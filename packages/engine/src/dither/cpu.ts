/**
 * Reference dithering on the CPU.
 *
 * Two jobs. Threshold dithering here is the yardstick the GPU shader is
 * measured against in the self-test. Error diffusion only exists here: each
 * pixel depends on the ones before it, which a fragment shader cannot express,
 * and at grid resolution it is cheap enough to run every frame.
 *
 * Shared rules: pixels are composited on black by their alpha first, colour is
 * nudged in sRGB and matched in OKLab, and output is always opaque.
 */
import { nearestIndex, rgbToOklab, srgbToOklab, type Lab, type RGB } from '../color';
import type { Raster } from '../palette';
import { spreadFor } from './threshold';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function prepare(src: Raster, palette: RGB[]) {
  const n = src.width * src.height;
  const rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = src.data[i * 4 + 3] / 255;
    rgb[i * 3] = (src.data[i * 4] / 255) * a;
    rgb[i * 3 + 1] = (src.data[i * 4 + 1] / 255) * a;
    rgb[i * 3 + 2] = (src.data[i * 4 + 2] / 255) * a;
  }
  const paletteLab: Lab[] = palette.map(rgbToOklab);
  const out: Raster = { width: src.width, height: src.height, data: new Uint8ClampedArray(n * 4) };
  return { n, rgb, paletteLab, out };
}

function write(out: Raster, i: number, c: RGB) {
  out.data[i * 4] = c[0];
  out.data[i * 4 + 1] = c[1];
  out.data[i * 4 + 2] = c[2];
  out.data[i * 4 + 3] = 255;
}

export function ditherThreshold(
  src: Raster,
  palette: RGB[],
  threshold: (x: number, y: number) => number,
  strength: number,
): Raster {
  const { rgb, paletteLab, out } = prepare(src, palette);
  const spread = spreadFor(palette.length, strength);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = y * src.width + x;
      const push = (threshold(x, y) - 0.5) * spread;
      const lab = srgbToOklab(clamp01(rgb[i * 3] + push), clamp01(rgb[i * 3 + 1] + push), clamp01(rgb[i * 3 + 2] + push));
      write(out, i, palette[nearestIndex(lab, paletteLab)]);
    }
  }
  return out;
}

/** [dx, dy, weight] for each neighbour that receives error. */
const KERNELS: Record<'floyd-steinberg' | 'atkinson', Array<[number, number, number]>> = {
  'floyd-steinberg': [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]],
  // Atkinson hands on only six eighths of the error, which is what keeps its
  // highlights and shadows clean.
  'atkinson': [[1, 0, 1 / 8], [2, 0, 1 / 8], [-1, 1, 1 / 8], [0, 1, 1 / 8], [1, 1, 1 / 8], [0, 2, 1 / 8]],
};

export function ditherDiffusion(
  src: Raster,
  palette: RGB[],
  kernel: 'floyd-steinberg' | 'atkinson',
  strength: number,
): Raster {
  const { rgb, paletteLab, out } = prepare(src, palette);
  const taps = KERNELS[kernel];
  const w = src.width, h = src.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r = clamp01(rgb[i * 3]), g = clamp01(rgb[i * 3 + 1]), b = clamp01(rgb[i * 3 + 2]);
      const chosen = palette[nearestIndex(srgbToOklab(r, g, b), paletteLab)];
      write(out, i, chosen);
      const er = (r - chosen[0] / 255) * strength;
      const eg = (g - chosen[1] / 255) * strength;
      const eb = (b - chosen[2] / 255) * strength;
      for (const [dx, dy, weight] of taps) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || xx >= w || yy >= h) continue;
        const j = (yy * w + xx) * 3;
        rgb[j] += er * weight;
        rgb[j + 1] += eg * weight;
        rgb[j + 2] += eb * weight;
      }
    }
  }
  return out;
}
