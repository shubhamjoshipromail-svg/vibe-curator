/**
 * Reference dithering on the CPU.
 *
 * Two jobs. Threshold dithering here is the yardstick the GPU shader is
 * measured against in the self-test. Error diffusion only exists here: each
 * pixel depends on the ones before it, which a fragment shader cannot express,
 * and at grid resolution it is cheap enough to run every frame.
 *
 * Shared rules:
 * - Pixels are composited on black by their alpha first; output is opaque.
 * - Candidate colours are chosen by OKLab distance, so the picks look right.
 * - Mixing is decided in linear light, so a dithered area reflects the same
 *   amount of light as the original. Mixing in sRGB or in OKLab lightness
 *   instead brightens every midtone and speckles pure black.
 */
import { linearToOklab, rgbToOklab, srgbToLinear, type Lab, type RGB } from '../color';
import type { Raster } from '../palette';

type Vec3 = [number, number, number];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function prepare(src: Raster, palette: RGB[]) {
  const n = src.width * src.height;
  const lin = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = src.data[i * 4 + 3] / 255;
    lin[i * 3] = srgbToLinear((src.data[i * 4] / 255) * a);
    lin[i * 3 + 1] = srgbToLinear((src.data[i * 4 + 1] / 255) * a);
    lin[i * 3 + 2] = srgbToLinear((src.data[i * 4 + 2] / 255) * a);
  }
  const paletteLab: Lab[] = palette.map(rgbToOklab);
  const paletteLin: Vec3[] = palette.map((c) => [srgbToLinear(c[0] / 255), srgbToLinear(c[1] / 255), srgbToLinear(c[2] / 255)]);
  const out: Raster = { width: src.width, height: src.height, data: new Uint8ClampedArray(n * 4) };
  return { lin, paletteLab, paletteLin, out };
}

function write(out: Raster, i: number, c: RGB) {
  out.data[i * 4] = c[0];
  out.data[i * 4 + 1] = c[1];
  out.data[i * 4 + 2] = c[2];
  out.data[i * 4 + 3] = 255;
}

/** Indices of the closest and second-closest palette entries. The first entry wins ties. */
function twoNearest(lab: Lab, paletteLab: Lab[]): [number, number] {
  let i1 = 0, i2 = 0, d1 = Infinity, d2 = Infinity;
  for (let i = 0; i < paletteLab.length; i++) {
    const p = paletteLab[i];
    const d = (lab[0] - p[0]) ** 2 + (lab[1] - p[1]) ** 2 + (lab[2] - p[2]) ** 2;
    if (d < d1) { d2 = d1; i2 = i1; d1 = d; i1 = i; }
    else if (d < d2) { d2 = d; i2 = i; }
  }
  return [i1, i2];
}

/**
 * Ordered dithering against a palette.
 *
 * For each pixel: take its two closest palette colours, find how far along the
 * line between them the pixel sits in linear light (q, 0 at the closest), and
 * pick the second colour where the pattern's threshold is below q * strength.
 */
export function ditherThreshold(
  src: Raster,
  palette: RGB[],
  threshold: (x: number, y: number) => number,
  strength: number,
): Raster {
  const { lin, paletteLab, paletteLin, out } = prepare(src, palette);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = y * src.width + x;
      const r = lin[i * 3], g = lin[i * 3 + 1], b = lin[i * 3 + 2];
      const [i1, i2] = twoNearest(linearToOklab(r, g, b), paletteLab);
      const a = paletteLin[i1], c = paletteLin[i2];
      const ex = c[0] - a[0], ey = c[1] - a[1], ez = c[2] - a[2];
      const len2 = ex * ex + ey * ey + ez * ez;
      const q = len2 > 0 ? clamp01(((r - a[0]) * ex + (g - a[1]) * ey + (b - a[2]) * ez) / len2) : 0;
      write(out, i, palette[threshold(x, y) < q * strength ? i2 : i1]);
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

/** Error diffusion, left to right and top to bottom, with error carried in linear light. */
export function ditherDiffusion(
  src: Raster,
  palette: RGB[],
  kernel: 'floyd-steinberg' | 'atkinson',
  strength: number,
): Raster {
  const { lin, paletteLab, paletteLin, out } = prepare(src, palette);
  const taps = KERNELS[kernel];
  const w = src.width, h = src.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r = clamp01(lin[i * 3]), g = clamp01(lin[i * 3 + 1]), b = clamp01(lin[i * 3 + 2]);
      const pick = twoNearest(linearToOklab(r, g, b), paletteLab)[0];
      write(out, i, palette[pick]);
      const chosen = paletteLin[pick];
      const er = (r - chosen[0]) * strength;
      const eg = (g - chosen[1]) * strength;
      const eb = (b - chosen[2]) * strength;
      for (const [dx, dy, weight] of taps) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || xx >= w || yy >= h) continue;
        const j = (yy * w + xx) * 3;
        lin[j] += er * weight;
        lin[j + 1] += eg * weight;
        lin[j + 2] += eb * weight;
      }
    }
  }
  return out;
}
