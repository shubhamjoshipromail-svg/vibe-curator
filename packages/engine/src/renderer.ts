/**
 * The renderer: source -> motion -> effect stack -> dither -> crisp upscale.
 *
 * Raw WebGL2, no framework. The engine only ever needs a chain of full-screen
 * passes, and compiling effects ourselves means the compile check and the
 * renderer are the same compiler with the same preamble, so a shader that
 * passes the check cannot then fail to render.
 */
import { rgbToOklab, srgbToLinear, type RGB } from './color';
import { ditherDiffusion } from './dither/cpu';
import { BLUE_NOISE_64 } from './dither/blue-noise-64';
import { bayerMatrix, frameOffset, patternShift } from './dither/threshold';
import { applyToneToRaster, isNeutral, toneFactors } from './tone';
import { effectScale, effectiveMotion, gradeFactors } from './feel';
import type { AudioLevels } from './audio-math';
import { HARNESS_LINE_OFFSET, buildEffectFragment, buildSceneFragment, guardEffectSource } from './gl/harness';
import { compileFragment, linkProgram, type Program } from './gl/program';
import { BLIT_FRAGMENT, DITHER_FRAGMENT, SOURCE_FRAGMENT, VERTEX } from './gl/shaders';
import { rampOf8, resolvePalette, type Raster } from './palette';
import { defaultScene, validateScene, type Scene, type SceneEffect } from './scene';

const MESSAGES = {
  'webgl2-unavailable': 'This browser does not support WebGL2, which Vibe Curator needs to render.',
  'context-lost': 'The graphics context was lost. Rendering resumes when the browser restores it.',
} as const;

export class EngineError extends Error {
  code: keyof typeof MESSAGES;
  constructor(code: keyof typeof MESSAGES) {
    super(MESSAGES[code]);
    this.name = 'EngineError';
    this.code = code;
  }
}

export type SourceElement = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;

export interface Renderer {
  setSource(el: SourceElement): void;
  setScene(scene: Scene): { ok: true } | { ok: false; errors: string[] };
  checkEffect(glsl: string): { ok: boolean; log: string };
  /** Compile the code of a generated scene without using it. */
  checkGenerator(glsl: string): { ok: boolean; log: string };
  /** Draws a frame. Returns false when nothing changed since the last one and the draw was skipped. */
  render(timeSeconds: number): boolean;
  /** The dithered picture at grid resolution, rows top to bottom. */
  readGrid(): Raster;
  toPNG(scale?: number): Promise<Blob>;
  /** The colours the picture is being reduced to right now. */
  palette(): RGB[];
  /** Live sound levels for audio-reactive effects, or null to fall back to the slow built-in swell. */
  setAudio(levels: AudioLevels | null): void;
  /** Say that the source is a stage canvas that has already applied the scene's motion. */
  setStaged(on: boolean): void;
  /** The scene in use. */
  scene(): Scene;
  resize(width: number, height: number): void;
  dispose(): void;
}

/** Longest source side the renderer will upload, before the device limit. */
export const MAX_SOURCE_SIDE = 4096;

export function gridSize(gridWidth: number, canvasW: number, canvasH: number): { width: number; height: number } {
  const width = Math.max(1, Math.min(gridWidth, canvasW));
  return { width, height: Math.max(1, Math.round((width * canvasH) / canvasW)) };
}

export function fitSource(w: number, h: number, maxSide: number): { width: number; height: number } {
  const longest = Math.max(w, h);
  if (longest <= maxSide) return { width: w, height: h };
  const k = maxSide / longest;
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}

/** Smallest whole-pixel scale that makes an export at least 1600 wide. */
export function defaultPngScale(gridWidth: number): number {
  return Math.max(1, Math.ceil(1600 / gridWidth));
}

/** A slow 120-second swell that stands in for the old app's session arc. */
export function energyAt(time: number): number {
  return 0.5 + 0.25 * Math.sin(time * 0.0524);
}

function sourceDims(el: SourceElement): { width: number; height: number } {
  if (typeof HTMLVideoElement !== 'undefined' && el instanceof HTMLVideoElement) {
    return { width: el.videoWidth, height: el.videoHeight };
  }
  if (typeof HTMLImageElement !== 'undefined' && el instanceof HTMLImageElement) {
    return { width: el.naturalWidth, height: el.naturalHeight };
  }
  return { width: el.width, height: el.height };
}

function scratchCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

/** Compiler logs count lines from the top of the harness; authors count from their own first line. */
function rebaseLog(log: string): string {
  return log.replace(/(ERROR|WARNING): (\d+):(\d+)/g, (_m, kind: string, file: string, line: string) =>
    `${kind}: ${file}:${Math.max(1, Number(line) - HARNESS_LINE_OFFSET)}`);
}

interface Target { texture: WebGLTexture; framebuffer: WebGLFramebuffer; width: number; height: number }

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!context) throw new EngineError('webgl2-unavailable');
  const gl: WebGL2RenderingContext = context;

  let scene: Scene = defaultScene({ kind: 'image', ref: '' });
  let palette: RGB[] = resolvePalette(scene.palette);
  let source: SourceElement | null = null;
  let sourceIsVideo = false;
  let sourceReady = false;
  let sourceSize = { width: 1, height: 1 };
  let lost = false;
  let rendered = false;
  let cpuGrid: Raster | null = null;
  // Bumped on every accepted change, so a frame can tell whether it would differ from the last.
  let sourceVersion = 0;
  let sceneVersion = 0;
  let lastFrameKey: string | null = null;
  let audioLevels: AudioLevels | null = null;
  let staged = false;
  // Which source and colour count the automatic palette was taken from; null until it has been.
  let autoPaletteKey: string | null = null;

  // GL objects, rebuilt by init() after a context restore.
  let vao: WebGLVertexArrayObject;
  let sourceProgram: Program;
  let ditherProgram: Program;
  let blitProgram: Program;
  let sourceTexture: WebGLTexture;
  let cpuTexture: WebGLTexture;
  let patternTextures: Record<string, { texture: WebGLTexture; size: number; levels: number }>;
  let effectPrograms: Map<string, Program>;
  let ping: Target | null = null;
  let pong: Target | null = null;
  let grid: Target | null = null;
  // Where a generated scene draws itself, and which code the picture in it came from.
  let gen: Target | null = null;
  let genFor: string | null = null;
  let maxTexture = MAX_SOURCE_SIDE;

  function makeTexture(filter: number): WebGLTexture {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function makeTarget(width: number, height: number, filter: number): Target {
    const texture = makeTexture(filter);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer, width, height };
  }

  function freeTarget(t: Target | null) {
    if (!t) return;
    gl.deleteTexture(t.texture);
    gl.deleteFramebuffer(t.framebuffer);
  }

  function makePattern(bytes: Uint8Array, size: number, levels: number) {
    const texture = makeTexture(gl.NEAREST);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, size, size, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    return { texture, size, levels };
  }

  function init() {
    maxTexture = Math.min(MAX_SOURCE_SIDE, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
    vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // One triangle that covers the viewport.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    sourceProgram = linkProgram(gl, VERTEX, SOURCE_FRAGMENT);
    ditherProgram = linkProgram(gl, VERTEX, DITHER_FRAGMENT);
    blitProgram = linkProgram(gl, VERTEX, BLIT_FRAGMENT);
    effectPrograms = new Map();

    sourceTexture = makeTexture(gl.LINEAR);
    cpuTexture = makeTexture(gl.NEAREST);
    const ranks = (n: 2 | 4 | 8) => Uint8Array.from(bayerMatrix(n), (v) => Math.round(v * n * n - 0.5));
    patternTextures = {
      'bayer2': makePattern(ranks(2), 2, 4),
      'bayer4': makePattern(ranks(4), 4, 16),
      'bayer8': makePattern(ranks(8), 8, 64),
      'blue-noise': makePattern(BLUE_NOISE_64, 64, 256),
    };
    ping = pong = grid = gen = null;
    genFor = null;
    sourceReady = false;
    rendered = false;
    lastFrameKey = null;
  }

  function ensureTargets() {
    const w = canvas.width, h = canvas.height;
    if (!ping || ping.width !== w || ping.height !== h) {
      freeTarget(ping);
      freeTarget(pong);
      ping = makeTarget(w, h, gl.LINEAR);
      pong = makeTarget(w, h, gl.LINEAR);
    }
    const g = gridSize(scene.dither.grid, w, h);
    if (!grid || grid.width !== g.width || grid.height !== g.height) {
      freeTarget(grid);
      grid = makeTarget(g.width, g.height, gl.NEAREST);
      cpuGrid = null;
    }
  }

  /** Upload the current source frame. Returns false when there is nothing to show yet. */
  function uploadSource(): boolean {
    if (!source) return false;
    const dims = sourceDims(source);
    if (!dims.width || !dims.height) return false; // a video that has not decoded a frame yet
    const fit = fitSource(dims.width, dims.height, maxTexture);
    let upload: TexImageSource = source;
    if (fit.width !== dims.width || fit.height !== dims.height) {
      const scratch = scratchCanvas(fit.width, fit.height);
      scratch.getContext('2d')!.drawImage(source, 0, 0, fit.width, fit.height);
      upload = scratch;
    }
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, upload);
    sourceSize = fit;
    sourceReady = true;
    return true;
  }

  /** A small copy of the source, for picking an automatic palette. */
  function sourceRaster(maxWidth: number): Raster | undefined {
    if (scene.source.kind === 'generated') {
      // The picture is whatever the code last drew. Shrink it by skipping pixels.
      if (!gen || genFor !== scene.generator?.glsl) return undefined;
      const full = readTarget(gen);
      const width = Math.min(maxWidth, full.width), height = Math.max(1, Math.round((full.height * width) / full.width));
      const data = new Uint8ClampedArray(width * height * 4);
      for (let y = 0; y < height; y++) {
        const sy = Math.min(full.height - 1, Math.floor((y * full.height) / height));
        for (let x = 0; x < width; x++) {
          const sx = Math.min(full.width - 1, Math.floor((x * full.width) / width));
          data.set(full.data.subarray((sy * full.width + sx) * 4, (sy * full.width + sx) * 4 + 4), (y * width + x) * 4);
        }
      }
      return { width, height, data };
    }
    if (!source) return undefined;
    const dims = sourceDims(source);
    if (!dims.width || !dims.height) return undefined;
    const width = Math.min(maxWidth, dims.width);
    const height = Math.max(1, Math.round((width * dims.height) / dims.width));
    const ctx = scratchCanvas(width, height).getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(source, 0, 0, width, height);
    return { width, height, data: ctx.getImageData(0, 0, width, height).data };
  }

  /**
   * Resolve the scene's palette. An automatic palette is taken once per source
   * and colour count: re-extracting on every slider move would stall on large
   * pictures, and on video the colours would jump to whichever frame was
   * showing when a control was touched.
   */
  function refreshPalette() {
    if (scene.palette.kind !== 'auto') {
      palette = resolvePalette(scene.palette);
      autoPaletteKey = null;
      return;
    }
    const tone = scene.tone ?? { brightness: 0, contrast: 0 };
    const of = scene.source.kind === 'generated' ? `g${scene.generator?.glsl ?? ''}` : sourceVersion;
    const key = `${of}:${scene.palette.count}:${tone.brightness}:${tone.contrast}`;
    if (key === autoPaletteKey) return;
    const raw = sourceRaster(128);
    // Pick colours from the picture as it will be shown, tone included.
    const raster = raw && applyToneToRaster(raw, scene.tone);
    palette = resolvePalette(scene.palette, raster);
    autoPaletteKey = raster ? key : null; // no frame yet: try again once there is one
    sceneVersion++;
  }

  function effectProgram(glsl: string, entry: 'effect' | 'scene' = 'effect'): { program?: Program; log: string } {
    const cacheKey = entry === 'scene' ? `scene\n${glsl}` : glsl;
    const cached = effectPrograms.get(cacheKey);
    if (cached) return { program: cached, log: '' };
    const guard = guardEffectSource(glsl, entry);
    if (!guard.ok) return { log: guard.errors.join('\n') };
    const fragment = entry === 'scene' ? buildSceneFragment(glsl) : buildEffectFragment(glsl);
    const check = compileFragment(gl, fragment);
    if (!check.ok) return { log: rebaseLog(check.log) };
    try {
      const program = linkProgram(gl, VERTEX, fragment);
      effectPrograms.set(cacheKey, program);
      return { program, log: '' };
    } catch (err) {
      return { log: err instanceof Error ? err.message : String(err) };
    }
  }

  function draw(target: Target | null, width: number, height: number) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function bind(program: Program, texture: WebGLTexture) {
    gl.useProgram(program.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const u = program.uniforms;
    if (u.uTexture) gl.uniform1i(u.uTexture, 0);
    if (u.uFlipY) gl.uniform1f(u.uFlipY, 0);
  }

  function runEffect(effect: SceneEffect, program: Program, from: Target, to: Target, time: number) {
    bind(program, from.texture);
    const u = program.uniforms;
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uResolution) gl.uniform2f(u.uResolution, to.width, to.height);
    if (u.uEnergy) gl.uniform1f(u.uEnergy, audioLevels ? Math.min(1, 0.25 + audioLevels.energy * 1.5) : energyAt(time));
    if (u.uIntensity) gl.uniform1f(u.uIntensity, Math.min(1, effect.intensity * effectScale(scene.feel)));
    for (let i = 0; i < 4; i++) {
      const loc = u[`uP${i}`];
      if (loc) gl.uniform1f(loc, effect.params[i]?.value ?? 0);
    }
    const ramp = rampOf8(palette);
    const matrix = (from4: RGB[]) => {
      const m = new Float32Array(16);
      from4.forEach((c, i) => m.set([c[0] / 255, c[1] / 255, c[2] / 255, 1], i * 4));
      return m;
    };
    if (u.uPaletteLo) gl.uniformMatrix4fv(u.uPaletteLo, false, matrix(ramp.slice(0, 4)));
    if (u.uPaletteHi) gl.uniformMatrix4fv(u.uPaletteHi, false, matrix(ramp.slice(4, 8)));
    const b = audioLevels?.bands ?? [];
    if (u.uAudioLo) gl.uniform4f(u.uAudioLo, b[0] ?? 0, b[1] ?? 0, b[2] ?? 0, b[3] ?? 0);
    if (u.uAudioHi) gl.uniform4f(u.uAudioHi, b[4] ?? 0, b[5] ?? 0, b[6] ?? 0, b[7] ?? 0);
    draw(to, to.width, to.height);
  }

  function runDither(from: Target, time: number) {
    const d = scene.dither;
    const u = ditherProgram.uniforms;
    const diffusion = d.mode === 'floyd-steinberg' || d.mode === 'atkinson';
    const pattern = patternTextures[d.mode];

    bind(ditherProgram, from.texture);
    // Mipmaps let a large canvas shrink to a small grid without aliasing.
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, (pattern ?? patternTextures['bayer2']).texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uPattern, 1);
    gl.uniform1i(u.uMode, diffusion ? 0 : d.mode === 'none' ? 1 : d.mode === 'halftone' ? 3 : 2);
    gl.uniform1i(u.uPatSize, pattern?.size ?? 2);
    gl.uniform1f(u.uPatLevels, pattern?.levels ?? 4);
    const shiftBy = patternShift(frameOffset(time, d.animate));
    gl.uniform2i(u.uShift, shiftBy.x, shiftBy.y);
    gl.uniform1f(u.uShiftCells, shiftBy.cells);
    gl.uniform1f(u.uStrength, d.strength);
    gl.uniform1f(u.uCell, d.cell);
    const angle = (d.angle * Math.PI) / 180;
    gl.uniform2f(u.uRot, Math.cos(angle), Math.sin(angle));

    const flat = (rows: number[][]) => {
      const out = new Float32Array(48);
      rows.forEach((r, i) => out.set(r, i * 3));
      return out;
    };
    gl.uniform3fv(u.uPal, flat(palette.map((c) => [c[0] / 255, c[1] / 255, c[2] / 255])));
    gl.uniform3fv(u.uPalLin, flat(palette.map((c) => c.map((v) => srgbToLinear(v / 255)))));
    gl.uniform3fv(u.uPalLab, flat(palette.map((c) => rgbToOklab(c))));
    gl.uniform1i(u.uPalCount, palette.length);

    draw(grid!, grid!.width, grid!.height);

    gl.bindTexture(gl.TEXTURE_2D, from.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    if (diffusion) {
      const raw = readTarget(grid!);
      cpuGrid = ditherDiffusion(raw, palette, d.mode as 'floyd-steinberg' | 'atkinson', d.strength);
      gl.bindTexture(gl.TEXTURE_2D, cpuTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cpuGrid.width, cpuGrid.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, cpuGrid.data);
    } else {
      cpuGrid = null;
    }
  }

  function readTarget(t: Target): Raster {
    const data = new Uint8ClampedArray(t.width * t.height * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer);
    gl.readPixels(0, 0, t.width, t.height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { width: t.width, height: t.height, data };
  }

  function render(time: number): boolean {
    if (lost || !canvas.width || !canvas.height) return false;
    // A staged canvas is redrawn by its owner at any time, so it is read afresh like video.
    const generated = scene.source.kind === 'generated' ? effectProgram(scene.generator?.glsl ?? '', 'scene').program : undefined;
    if (scene.source.kind === 'generated' && !generated) return false;
    if (!generated && (sourceIsVideo || staged || !sourceReady)) {
      const fresh = uploadSource();
      if (!fresh && !sourceReady) return false; // nothing to show yet; keep whatever is on screen
    }
    if (scene.palette.kind === 'auto' && autoPaletteKey === null) refreshPalette();

    // A still picture with a still pattern would come out identical, so skip it.
    // This is what keeps error diffusion, which runs on the CPU, from burning a
    // core to redraw the same frame sixty times a second.
    const d = scene.dither;
    const usesPattern = d.mode !== 'none' && d.mode !== 'floyd-steinberg' && d.mode !== 'atkinson';
    const moving = Boolean(generated) || sourceIsVideo || staged || effectiveMotion(scene).kind !== 'none' || scene.effects.some((e) => e.enabled);
    const frameKey = moving
      ? null
      : `${sceneVersion}|${sourceVersion}|${canvas.width}x${canvas.height}|${usesPattern ? frameOffset(time, d.animate) : 0}`;
    if (frameKey !== null && frameKey === lastFrameKey && rendered) return false;
    lastFrameKey = frameKey;
    ensureTargets();
    gl.bindVertexArray(vao);
    gl.disable(gl.BLEND);

    // 0. A generated scene draws its own picture first. The dither will shrink it to the grid
    // anyway, so it is drawn at about twice the grid, not at the size of the screen: that is
    // what lets heavy code run all day on a laptop.
    if (generated) {
      const width = Math.min(canvas.width, Math.max(grid!.width * 2, 480));
      const height = Math.max(1, Math.round((width * canvas.height) / canvas.width));
      if (!gen || gen.width !== width || gen.height !== height) { freeTarget(gen); gen = makeTarget(width, height, gl.LINEAR); }
      runEffect({ name: scene.source.ref, glsl: '', params: scene.generator!.params, intensity: 1, enabled: true }, generated, { texture: sourceTexture } as Target, gen, time);
      genFor = scene.generator!.glsl;
      // Colours picked from the picture need it drawn first, or the first frame comes out in a stand-in palette.
      if (scene.palette.kind === 'auto' && autoPaletteKey === null) refreshPalette();
      sourceSize = { width, height };
    }

    // 1. Source, cover-fitted, with motion.
    bind(sourceProgram, generated ? gen!.texture : sourceTexture);
    const su = sourceProgram.uniforms;
    const canvasAspect = canvas.width / canvas.height;
    const sourceAspect = sourceSize.width / sourceSize.height;
    gl.uniform2f(su.uCover,
      sourceAspect > canvasAspect ? canvasAspect / sourceAspect : 1,
      sourceAspect > canvasAspect ? 1 : sourceAspect / canvasAspect);
    // When a stage feeds the renderer it has already moved the picture.
    const motion = staged ? { kind: 'none' as const, amount: 0, speed: 1 } : effectiveMotion(scene);
    gl.uniform1i(su.uMotion, motion.kind === 'drift' ? 1 : motion.kind === 'flow' ? 2 : 0);
    gl.uniform1f(su.uAmount, motion.amount);
    gl.uniform1f(su.uSpeed, motion.speed);
    gl.uniform1f(su.uTime, time);
    const grade = gradeFactors(scene.feel);
    gl.uniform1i(su.uGradeOn, grade.on ? 1 : 0);
    if (grade.on) gl.uniform4f(su.uGrade, grade.warmth, grade.vignette, grade.glow, grade.haze);
    const toned = !isNeutral(scene.tone);
    gl.uniform1i(su.uToneOn, toned ? 1 : 0);
    if (toned) {
      const { slope, gamma } = toneFactors(scene.tone!);
      gl.uniform1f(su.uToneSlope, slope);
      gl.uniform1f(su.uToneGamma, gamma);
    }
    draw(ping!, ping!.width, ping!.height);

    // 2. Effects, ping-ponging between two targets.
    let from = ping!, to = pong!;
    for (const effect of scene.effects) {
      if (!effect.enabled) continue;
      const { program } = effectProgram(effect.glsl);
      if (!program) continue; // setScene already refused scenes with broken effects
      runEffect(effect, program, from, to, time);
      [from, to] = [to, from];
    }

    // 3. Dither into the grid.
    runDither(from, time);

    // 4. Crisp upscale to the canvas.
    bind(blitProgram, cpuGrid ? cpuTexture : grid!.texture);
    gl.uniform1f(blitProgram.uniforms.uFlipY, 1);
    draw(null, canvas.width, canvas.height);
    rendered = true;
    return true;
  }

  const onLost = (e: Event) => { e.preventDefault(); lost = true; };
  const onRestored = () => { lost = false; init(); };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  init();

  return {
    setSource(el) {
      source = el;
      sourceIsVideo = typeof HTMLVideoElement !== 'undefined' && el instanceof HTMLVideoElement;
      sourceReady = false;
      sourceVersion++;
      if (!lost) uploadSource();
      refreshPalette();
    },

    setScene(next) {
      const checked = validateScene(next);
      if (!checked.ok) return checked;
      if (!lost) {
        const errors: string[] = [];
        checked.scene.effects.forEach((effect, i) => {
          if (!effect.enabled) return;
          const { program, log } = effectProgram(effect.glsl);
          if (!program) errors.push(`effects[${i}]: ${log}`);
        });
        if (checked.scene.source.kind === 'generated') {
          const { program, log } = effectProgram(checked.scene.generator!.glsl, 'scene');
          if (!program) errors.push(`generator: ${log}`);
        }
        if (errors.length) return { ok: false, errors };
      }
      scene = structuredClone(checked.scene);
      sceneVersion++;
      refreshPalette();
      return { ok: true };
    },

    checkEffect(glsl) {
      if (lost) return { ok: false, log: MESSAGES['context-lost'] };
      const { program, log } = effectProgram(glsl);
      return { ok: Boolean(program), log };
    },

    checkGenerator(glsl) {
      if (lost) return { ok: false, log: MESSAGES['context-lost'] };
      const { program, log } = effectProgram(glsl, 'scene');
      return { ok: Boolean(program), log };
    },

    render,

    readGrid() {
      if (!rendered || !grid || lost) return { width: 1, height: 1, data: new Uint8ClampedArray(4) };
      if (cpuGrid) return { width: cpuGrid.width, height: cpuGrid.height, data: new Uint8ClampedArray(cpuGrid.data) };
      return readTarget(grid);
    },

    setAudio(levels) { audioLevels = levels; },

    setStaged(on) { staged = on; lastFrameKey = null; },

    palette: () => palette.map((c) => [...c] as RGB),

    scene: () => structuredClone(scene),

    toPNG(scale) {
      const g = this.readGrid();
      const k = Math.max(1, Math.floor(scale ?? defaultPngScale(g.width)));
      const small = scratchCanvas(g.width, g.height);
      small.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(g.data), g.width, g.height), 0, 0);
      const big = scratchCanvas(g.width * k, g.height * k);
      const ctx = big.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, big.width, big.height);
      return new Promise<Blob>((resolve, reject) => {
        big.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The browser could not encode the PNG.'))), 'image/png');
      });
    },

    resize(width, height) {
      canvas.width = Math.max(1, Math.round(width));
      canvas.height = Math.max(1, Math.round(height));
    },

    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
