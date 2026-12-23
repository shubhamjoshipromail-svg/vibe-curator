/**
 * Getting a scene out: GIF, video, a self-contained page, and the scene file.
 *
 * Nothing here needs a library. The dithered picture already uses at most 16
 * colours, which is exactly what GIF wants, so the encoder is small; video goes
 * through the browser's own recorder.
 */
import type { RGB } from './color';
import type { Raster } from './palette';
import { DEFAULT_AUDIO, DEFAULT_FEEL, loopSeconds, type Scene } from './scene';

/** A scene together with its picture, so it can be opened anywhere. This is the `.vibe.json` file. */
export interface SceneBundle {
  version: 1;
  scene: Scene;
  /** The picture or clip, inline. A built-in animated scene carries none. */
  source: { kind: 'image' | 'video'; dataUrl: string } | { kind: 'procedural' } | { kind: 'generated' };
  /** An optional looping music track, inline. */
  music?: { name: string; dataUrl: string };
  /** What a library shows for this scene. */
  meta?: { name: string; description?: string; tags?: string[] };
}

/** Anything that can draw the scene at a given time and be read back. A Runtime's frames() or a bare Renderer. */
export interface Frames {
  render(time: number): unknown;
  readGrid(): Raster;
  palette(): RGB[];
  scene(): Scene;
}

/** JSON merge patch (RFC 7396): objects merge, everything else replaces, null removes. One addition, below. */
export function mergePatch(target: unknown, patch: unknown, field = ''): unknown {
  if (typeof patch !== 'object' || patch === null || Array.isArray(patch)) return structuredClone(patch);
  const from = typeof target === 'object' && target !== null && !Array.isArray(target) ? (target as Record<string, unknown>) : {};
  const to = patch as Record<string, unknown>;
  // A patch that switches `kind` (preset palette to automatic, say) replaces the
  // object, so fields that belonged to the old kind do not linger. Every kind of
  // motion and ambience has the same fields, so there the others stay.
  const base: Record<string, unknown> = 'kind' in to && to.kind !== from.kind && field !== 'motion' && field !== 'ambience' ? {} : { ...from };
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    if (value === null) delete base[key];
    else base[key] = mergePatch(base[key], value, key);
  }
  return base;
}

/**
 * Apply an agent's partial scene. Two kindnesses on top of the merge: sound and
 * feel start from their defaults when the scene has none, and an effect named
 * without its code keeps the code it has, since replies leave out the code of
 * effects that are off.
 */
export function patchScene(scene: Scene, patch: unknown): unknown {
  if (typeof patch !== 'object' || patch === null || Array.isArray(patch)) return mergePatch(scene, patch);
  const p = { ...(patch as Record<string, unknown>) };
  const from: Scene = { ...scene };
  if (p.audio && !from.audio) from.audio = structuredClone(DEFAULT_AUDIO);
  if (p.feel && !from.feel) from.feel = { ...DEFAULT_FEEL };
  if (Array.isArray(p.effects)) {
    p.effects = p.effects.map((e) => {
      const had = e && typeof e === 'object' && e.glsl === undefined ? scene.effects.find((x) => x.name === e.name) : undefined;
      return had ? { ...had, ...e } : e;
    });
  }
  return mergePatch(from, p);
}

// --- GIF --------------------------------------------------------------------

/** Palette indexes for a dithered raster, each pixel repeated `scale` times each way. */
export function indexFrame(raster: Raster, palette: RGB[], scale: number): Uint8Array {
  const lookup = new Map<number, number>();
  palette.forEach((c, i) => { const key = (c[0] << 16) | (c[1] << 8) | c[2]; if (!lookup.has(key)) lookup.set(key, i); });
  const { width, height, data } = raster;
  const out = new Uint8Array(width * scale * height * scale);
  for (let y = 0; y < height; y++) {
    const rowStart = y * scale * width * scale;
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4;
      const index = lookup.get((data[o] << 16) | (data[o + 1] << 8) | data[o + 2]) ?? 0;
      out.fill(index, rowStart + x * scale, rowStart + (x + 1) * scale);
    }
    for (let k = 1; k < scale; k++) out.copyWithin(rowStart + k * width * scale, rowStart, rowStart + width * scale);
  }
  return out;
}

function lzw(indexes: Uint8Array, minCodeSize: number, out: number[]) {
  const clear = 1 << minCodeSize, end = clear + 1;
  let codeSize = minCodeSize + 1, next = end + 1;
  let table = new Map<number, number>();
  let bits = 0, bitCount = 0;
  const block: number[] = [];
  const flushBlock = () => { if (block.length) { out.push(block.length, ...block); block.length = 0; } };
  const emit = (code: number) => {
    bits |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      block.push(bits & 255);
      if (block.length === 255) flushBlock();
      bits >>>= 8;
      bitCount -= 8;
    }
  };

  emit(clear);
  let prefix = indexes[0];
  for (let i = 1; i < indexes.length; i++) {
    const k = indexes[i];
    const key = (prefix << 8) | k;
    const found = table.get(key);
    if (found !== undefined) { prefix = found; continue; }
    emit(prefix);
    if (next === 4096) {
      emit(clear);
      next = end + 1;
      codeSize = minCodeSize + 1;
      table = new Map();
    } else {
      if (next >= 1 << codeSize) codeSize++;
      table.set(key, next++);
    }
    prefix = k;
  }
  emit(prefix);
  emit(end);
  if (bitCount > 0) block.push(bits & 255);
  flushBlock();
  out.push(0);
}

/**
 * Encode a looping GIF89a from frames of palette indexes.
 * `delayCs` is the time per frame in hundredths of a second.
 */
export function encodeGif(frames: Uint8Array[], width: number, height: number, palette: RGB[], delayCs: number): Uint8Array {
  const depth = Math.max(1, Math.ceil(Math.log2(Math.max(2, palette.length))));
  const out: number[] = [];
  const word = (v: number) => out.push(v & 255, (v >> 8) & 255);
  out.push(...[...'GIF89a'].map((c) => c.charCodeAt(0)));
  word(width);
  word(height);
  out.push(0x80 | ((depth - 1) << 4) | (depth - 1), 0, 0);
  for (let i = 0; i < 1 << depth; i++) out.push(...(palette[i] ?? [0, 0, 0]));
  out.push(0x21, 0xff, 0x0b, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 0x03, 0x01, 0, 0, 0); // loop forever
  for (const frame of frames) {
    out.push(0x21, 0xf9, 0x04, 0x00);
    word(delayCs);
    out.push(0, 0);
    out.push(0x2c);
    word(0); word(0); word(width); word(height);
    out.push(0);
    const minCodeSize = Math.max(2, depth);
    out.push(minCodeSize);
    lzw(frame, minCodeSize, out);
  }
  out.push(0x3b);
  return Uint8Array.from(out);
}

export interface LoopOptions {
  /** Length in seconds. Defaults to the scene's own loop length. */
  seconds?: number;
  /** Frames per second. GIF defaults to 12, video to 30. */
  fps?: number;
  /** Whole-pixel enlargement of the grid. Defaults to the smallest that reaches 640 wide. */
  scale?: number;
}

function loopPlan(renderer: Frames, opts: LoopOptions, defaultFps: number) {
  const grid = renderer.readGrid();
  const fps = Math.min(60, Math.max(1, opts.fps ?? defaultFps));
  const seconds = Math.min(20, Math.max(0.1, opts.seconds ?? loopSeconds(renderer.scene())));
  const scale = Math.max(1, Math.floor(opts.scale ?? Math.ceil(640 / grid.width)));
  return { fps, seconds, scale, frames: Math.max(1, Math.round(seconds * fps)) };
}

/** How many frames at the start of a loop are spent dissolving out of its end. */
export function seamFrames(frames: number, fps: number): number {
  return Math.min(Math.round(fps * 0.8), Math.floor(frames / 3));
}

/**
 * Two dithered frames mixed pixel by pixel, `share` of them from the second.
 * Whole pixels are swapped rather than blended, so no colour outside the
 * palette appears and the mix looks like more dither.
 */
export function dissolve(from: Raster, to: Raster, share: number): Raster {
  const a = new Uint32Array(from.data.buffer, from.data.byteOffset, from.width * from.height);
  const b = new Uint32Array(to.data.buffer, to.data.byteOffset, to.width * to.height);
  const data = new Uint8ClampedArray(from.data.length);
  const out = new Uint32Array(data.buffer);
  for (let i = 0; i < out.length; i++) {
    const x = i % from.width, y = Math.floor(i / from.width);
    const noise = (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1; // evenly spread, no visible pattern
    out[i] = noise < share ? b[i] : a[i];
  }
  return { width: from.width, height: from.height, data };
}

const keep = (r: Raster): Raster => ({ width: r.width, height: r.height, data: new Uint8ClampedArray(r.data) });

/** Render the scene's loop to a GIF. */
export function renderGif(renderer: Frames, opts: LoopOptions = {}): Blob {
  renderer.render(0);
  const { fps, scale, frames } = loopPlan(renderer, opts, 12);
  const palette = renderer.palette();
  const indexed: Uint8Array[] = [];
  let size = { width: 1, height: 1 };
  // Rain, waves and effects never repeat, so the frames after the end dissolve into the first ones.
  const seam = seamFrames(frames, fps);
  const start: Raster[] = [];
  for (let i = 0; i < frames + seam; i++) {
    renderer.render(i / fps);
    let grid = renderer.readGrid();
    if (i < seam) start.push(keep(grid));
    if (i >= frames) grid = dissolve(grid, start[i - frames], (i - frames + 1) / (seam + 1));
    size = { width: grid.width * scale, height: grid.height * scale };
    if (i < frames) indexed.push(indexFrame(grid, palette, scale));
    else indexed[i - frames] = indexFrame(grid, palette, scale);
  }
  const bytes = encodeGif(indexed, size.width, size.height, palette, Math.max(2, Math.round(100 / fps)));
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}

/** Record the scene's loop with the browser's own video recorder. Takes as long as the clip is. */
/**
 * Wait, even in a tab that is not in front. Browsers slow a hidden page's
 * timers (a worker's too) until a recording turns into a slideshow, but not
 * messages, so a hidden page passes itself messages until the time has come.
 */
export async function pause(ms: number): Promise<void> {
  if (typeof document === 'undefined' || !document.hidden) return new Promise((r) => setTimeout(r, ms));
  const end = performance.now() + ms;
  const { port1, port2 } = new MessageChannel();
  do { await new Promise<void>((r) => { port1.onmessage = () => r(); port2.postMessage(0); }); } while (performance.now() < end);
  port1.close();
}

/** Refuse a recording that got so few frames that it would play as a slideshow. */
export function enoughFrames(got: number, seconds: number, fps: number): void {
  if (got < (seconds * fps) / 4) throw new Error(`The recording came out broken: only ${got} frames in ${Math.round(seconds)} seconds. Nothing was saved. Bring the preview tab to the front, leave it there while it records, and try again.`);
}

export async function recordVideo(renderer: Frames, opts: LoopOptions = {}): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') throw new Error('This browser cannot record video.');
  renderer.render(0);
  const { fps, scale, frames } = loopPlan(renderer, opts, 30);
  const first = renderer.readGrid();
  const small = document.createElement('canvas');
  small.width = first.width;
  small.height = first.height;
  const big = document.createElement('canvas');
  big.width = first.width * scale;
  big.height = first.height * scale;
  const ctx = big.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const mimeType = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
  if (!mimeType) throw new Error('This browser has no video format it can record.');
  const stream = big.captureStream(0);
  const track = stream.getVideoTracks()[0] as MediaStreamTrack & { requestFrame?: () => void };
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 12_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
  // The frames after the end are drawn first and dissolve into the opening ones, so the loop does not jump.
  const seam = seamFrames(frames, fps);
  const end: Raster[] = [];
  for (let i = 0; i < seam; i++) { renderer.render((frames + i) / fps); end.push(keep(renderer.readGrid())); }
  recorder.start();
  for (let i = 0; i < frames; i++) {
    renderer.render(i / fps);
    let grid = renderer.readGrid();
    if (i < seam) grid = dissolve(end[i], grid, (i + 1) / (seam + 1));
    small.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(grid.data), grid.width, grid.height), 0, 0);
    ctx.drawImage(small, 0, 0, big.width, big.height);
    track.requestFrame?.();
    await pause(1000 / fps);
  }
  recorder.stop();
  await stopped;
  track.stop();
  return new Blob(chunks, { type: mimeType.split(';')[0] });
}

// --- single-file page ---------------------------------------------------------

/**
 * One HTML file that plays the scene with no network and no install.
 * `playerJs` is the built player script, which defines window.VibePlayer.
 */
export function buildHtml(bundle: SceneBundle, playerJs: string): string {
  // Neither the data nor the script may contain a literal closing script tag.
  const data = JSON.stringify(bundle).replace(/</g, '\\u003c');
  const script = playerJs.replace(/<\/script/gi, '<\\/script');
  return [
    '<!doctype html>',
    '<html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Vibe Curator scene</title>',
    '<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#vibe{position:fixed;inset:0}canvas{display:block;image-rendering:pixelated}</style>',
    '</head><body><div id="vibe"></div>',
    `<script type="application/json" id="vibe-bundle">${data}</script>`,
    `<script>${script}</script>`,
    '<script>VibePlayer.start(document.getElementById("vibe"), JSON.parse(document.getElementById("vibe-bundle").textContent));</script>',
    '</body></html>',
  ].join('\n');
}
