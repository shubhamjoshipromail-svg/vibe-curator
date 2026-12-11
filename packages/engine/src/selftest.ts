/**
 * In-page self-test.
 *
 * Unit tests cover the maths in Node, but Node has no GPU. This runs in a real
 * browser and holds the renderer to the CPU reference: for every pattern mode
 * the GPU's dithered grid must match ditherThreshold on the same pixels. If the
 * two disagree, fix the shader or the reference; do not loosen the tolerance.
 */
import { rgbToHex } from './color';
import { ditherThreshold } from './dither/cpu';
import { makeThreshold } from './dither/threshold';
import { BUILTIN_EFFECTS } from './gl/harness';
import { resolvePalette, type Raster } from './palette';
import { createRenderer } from './renderer';
import { defaultScene, type DitherMode, type Scene } from './scene';

export interface SelfTestRow { name: string; ok: boolean; detail: string }

const W = 256, H = 144;

function testCanvas(paint: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  paint(c.getContext('2d', { willReadFrequently: true })!);
  return c;
}

/** A black-to-white ramp across, tinted red at the top and blue at the bottom. */
function rampSource(): HTMLCanvasElement {
  return testCanvas((ctx) => {
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const v = x, k = y / (H - 1);
        img.data.set([Math.round(v * (1 - 0.3 * k)), Math.round(v * 0.7), Math.round(v * (0.7 + 0.3 * k)), 255], (y * W + x) * 4);
      }
    }
    ctx.putImageData(img, 0, 0);
  });
}

function rasterOf(c: HTMLCanvasElement): Raster {
  return { width: W, height: H, data: c.getContext('2d')!.getImageData(0, 0, W, H).data };
}

function sceneFor(mode: DitherMode, paletteName: string): Scene {
  const s = defaultScene({ kind: 'image', ref: 'selftest' });
  s.dither = { ...s.dither, mode, grid: W, cell: 6, angle: 30 };
  s.palette = { kind: 'preset', name: paletteName };
  return s;
}

export async function runSelfTest(): Promise<SelfTestRow[]> {
  const rows: SelfTestRow[] = [];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const renderer = createRenderer(canvas);
  const attempt = (name: string, fn: () => { ok: boolean; detail: string }) => {
    try { rows.push({ name, ...fn() }); }
    catch (err) { rows.push({ name, ok: false, detail: `threw: ${err instanceof Error ? err.message : String(err)}` }); }
  };

  const ramp = rampSource();
  const rampPixels = rasterOf(ramp);
  renderer.setSource(ramp);

  // 1. GPU pattern dithering matches the CPU reference.
  for (const mode of ['bayer2', 'bayer4', 'bayer8', 'blue-noise', 'halftone'] as const) {
    for (const paletteName of ['mono', 'dusk8']) {
      attempt(`${mode} / ${paletteName}: GPU matches reference`, () => {
        const scene = sceneFor(mode, paletteName);
        const set = renderer.setScene(scene);
        if (!set.ok) return { ok: false, detail: set.errors.join('; ') };
        renderer.render(0);
        const gpu = renderer.readGrid();
        const cpu = ditherThreshold(rampPixels, resolvePalette(scene.palette), makeThreshold(scene.dither, 0), scene.dither.strength);
        if (gpu.width !== W || gpu.height !== H) return { ok: false, detail: `grid was ${gpu.width}x${gpu.height}` };
        let diff = 0;
        for (let i = 0; i < W * H; i++) {
          if (gpu.data[i * 4] !== cpu.data[i * 4] || gpu.data[i * 4 + 1] !== cpu.data[i * 4 + 1] || gpu.data[i * 4 + 2] !== cpu.data[i * 4 + 2]) diff++;
        }
        const pct = (diff / (W * H)) * 100;
        return { ok: pct <= 1, detail: `${diff} of ${W * H} pixels differ (${pct.toFixed(2)}%)` };
      });
    }
  }

  // 2. Every built-in effect compiles under the ES 3.00 harness.
  for (const effect of BUILTIN_EFFECTS) {
    attempt(`built-in effect compiles: ${effect.name}`, () => {
      const r = renderer.checkEffect(effect.glsl);
      return { ok: r.ok, detail: r.ok ? 'ok' : r.log };
    });
  }

  // 3. Error diffusion only ever outputs palette colours.
  for (const mode of ['floyd-steinberg', 'atkinson'] as const) {
    attempt(`${mode} / dusk8: only palette colours`, () => {
      const scene = sceneFor(mode, 'dusk8');
      const set = renderer.setScene(scene);
      if (!set.ok) return { ok: false, detail: set.errors.join('; ') };
      renderer.render(0);
      const out = renderer.readGrid();
      const allowed = new Set(resolvePalette(scene.palette).map(rgbToHex));
      const seen = new Set<string>();
      for (let i = 0; i < out.width * out.height; i++) seen.add(rgbToHex([out.data[i * 4], out.data[i * 4 + 1], out.data[i * 4 + 2]]));
      const strays = [...seen].filter((h) => !allowed.has(h));
      return { ok: strays.length === 0 && seen.size > 2, detail: strays.length ? `stray colours: ${strays.slice(0, 4).join(', ')}` : `${seen.size} palette colours used` };
    });
  }

  // 4. Transparency is composited on black, so it renders as the darkest colour.
  attempt('transparent source renders as the darkest colour', () => {
    renderer.setSource(testCanvas(() => {}));
    const scene = sceneFor('bayer4', 'dusk8');
    renderer.setScene(scene);
    renderer.render(0);
    const out = renderer.readGrid();
    const seen = new Set<string>();
    for (let i = 0; i < out.width * out.height; i++) seen.add(rgbToHex([out.data[i * 4], out.data[i * 4 + 1], out.data[i * 4 + 2]]));
    return { ok: seen.size === 1 && seen.has('#0d0b1e'), detail: [...seen].slice(0, 4).join(', ') };
  });

  // 5. A broken effect is refused with a compiler log, and the scene is not applied.
  attempt('broken effect is refused with a log', () => {
    const glsl = 'vec4 effect(vec2 uv, vec4 src){ return nope; }';
    const check = renderer.checkEffect(glsl);
    const scene = sceneFor('bayer4', 'mono');
    scene.effects = [{ name: 'broken', glsl, params: [], intensity: 1, enabled: true }];
    const set = renderer.setScene(scene);
    const ok = !check.ok && check.log.length > 0 && !set.ok && set.errors[0].startsWith('effects[0]:');
    return { ok, detail: check.log.trim().split('\n')[0] || 'no log' };
  });

  // 6. Fixes from the branch review.
  const coloursOf = () => {
    const out = renderer.readGrid();
    const seen = new Set<string>();
    for (let i = 0; i < out.width * out.height; i++) seen.add(rgbToHex([out.data[i * 4], out.data[i * 4 + 1], out.data[i * 4 + 2]]));
    return seen;
  };

  attempt('own colours: a logo on a transparent background keeps its black backdrop', () => {
    renderer.setSource(testCanvas((ctx) => { ctx.fillStyle = '#101040'; ctx.fillRect(64, 36, 128, 72); }));
    const scene = sceneFor('bayer4', 'mono');
    scene.palette = { kind: 'auto', count: 2 };
    renderer.setScene(scene);
    renderer.render(0);
    const seen = coloursOf();
    return { ok: seen.has('#000000') && seen.has('#101040'), detail: [...seen].join(', ') };
  });

  attempt('own colours are picked once per source, not on every scene change', () => {
    const live = testCanvas((ctx) => { ctx.fillStyle = '#204080'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e0e0e0'; ctx.fillRect(0, 0, W / 2, H); });
    renderer.setSource(live);
    const scene = sceneFor('bayer4', 'mono');
    scene.palette = { kind: 'auto', count: 2 };
    renderer.setScene(scene);
    renderer.render(0);
    const before = [...coloursOf()].sort().join(',');
    // Repaint the same canvas, then nudge an unrelated control.
    const ctx = live.getContext('2d')!;
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, W, H);
    scene.dither.strength = 0.9;
    renderer.setScene(scene);
    scene.dither.strength = 1;
    renderer.setScene(scene);
    renderer.render(0);
    const after = [...coloursOf()].sort().join(',');
    return { ok: before === after && !after.includes('#ff0000'), detail: `${before} -> ${after}` };
  });

  attempt('a still scene is drawn once, then skipped until something changes', () => {
    renderer.setSource(ramp);
    const scene = sceneFor('atkinson', 'mono');
    renderer.setScene(scene);
    const first = renderer.render(0);
    const second = renderer.render(1);
    scene.dither.grid = 128;
    renderer.setScene(scene);
    const third = renderer.render(2);
    scene.dither.mode = 'bayer4';
    scene.dither.animate = 1;
    renderer.setScene(scene);
    const moving = [renderer.render(3), renderer.render(3.5)];
    return { ok: first === true && second === false && third === true && moving.every((v) => v === true), detail: `${first}, ${second}, ${third}, ${moving.join(', ')}` };
  });

  renderer.dispose();
  return rows;
}
