/**
 * Reference dithering on the CPU.
 *
 * Two jobs. Threshold dithering here is the yardstick the GPU shader is
 * measured against in the self-test. Error diffusion only exists here: each
 * pixel depends on the ones before it, which a fragment shader cannot express.
 *
 * Shared rules, for every mode:
 * - Pixels are composited on black by their alpha first; output is opaque.
 * - Each pixel is described as a mix of two palette colours: the closest one
 *   in OKLab, and the closest one that is a different colour. Choosing by
 *   OKLab makes the pair look right.
 * - How much of each is decided in linear light, weighted by how bright each
 *   channel looks (Rec. 709). So a dithered area reflects the light the
 *   original did, for colours as well as greys, and pure black and white stay
 *   clean.
 * - The pair is ordered dark to light, so a pattern keeps one polarity across
 *   the tonal range: light dots grow out of the same centres.
 */
import { rgbToOklab, srgbToLinear, type Lab, type RGB } from '../color';
import type { Raster } from '../palette';

/** Rec. 709 luminance weights, for linear RGB. The GPU shader uses the same. */
const WR = 0.2126, WG = 0.7152, WB = 0.0722;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const LINEAR_OF_BYTE = Float32Array.from({ length: 256 }, (_, v) => srgbToLinear(v / 255));

interface Prepared {
  n: number;
  lin: Float32Array;        // the picture, linear RGB
  count: number;
  palLin: Float32Array;     // palette, linear RGB
  palLab: Float32Array;     // palette, OKLab
  palLum: Float32Array;     // palette, luminance
  out: Raster;
}

function prepare(src: Raster, palette: RGB[]): Prepared {
  const n = src.width * src.height;
  const lin = new Float32Array(n * 3);
  const data = src.data;
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if (data[o + 3] === 255) {
      // Opaque pixels, which is nearly all of them, skip three pow() calls each.
      lin[i * 3] = LINEAR_OF_BYTE[data[o]];
      lin[i * 3 + 1] = LINEAR_OF_BYTE[data[o + 1]];
      lin[i * 3 + 2] = LINEAR_OF_BYTE[data[o + 2]];
    } else {
      const a = data[o + 3] / 255;
      lin[i * 3] = srgbToLinear((data[o] / 255) * a);
      lin[i * 3 + 1] = srgbToLinear((data[o + 1] / 255) * a);
      lin[i * 3 + 2] = srgbToLinear((data[o + 2] / 255) * a);
    }
  }
  const count = palette.length;
  const palLin = new Float32Array(count * 3);
  const palLab = new Float32Array(count * 3);
  const palLum = new Float32Array(count);
  palette.forEach((c, i) => {
    const r = srgbToLinear(c[0] / 255), g = srgbToLinear(c[1] / 255), b = srgbToLinear(c[2] / 255);
    palLin.set([r, g, b], i * 3);
    palLab.set(rgbToOklab(c) as Lab, i * 3);
    palLum[i] = WR * r + WG * g + WB * b;
  });
  const out: Raster = { width: src.width, height: src.height, data: new Uint8ClampedArray(n * 4) };
  return { n, lin, count, palLin, palLab, palLum, out };
}

function write(out: Raster, i: number, c: RGB) {
  out.data[i * 4] = c[0];
  out.data[i * 4 + 1] = c[1];
  out.data[i * 4 + 2] = c[2];
  out.data[i * 4 + 3] = 255;
}

/** Scratch result of mixOf, reused so the per-pixel loop allocates nothing. */
const mix = { dark: 0, light: 0, q: 0, nearestIsDark: true };

/**
 * Describe a linear colour as `q` of the way from palette[dark] to palette[light].
 * The first palette entry wins ties.
 */
function mixOf(p: Prepared, r: number, g: number, b: number): void {
  const { palLab, palLin, palLum, count } = p;
  let i1 = 0, i2 = 0;
  if (count === 2 && palLum[0] !== palLum[1]) {
    // Two colours leave no pair to choose, only which of them is closer.
    pairOfTwo(p, r, g, b);
    return;
  }
  // OKLab of the pixel, inlined from color.ts to keep this loop allocation-free.
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  let d1 = Infinity;
  for (let i = 0; i < count; i++) {
    const dl = L - palLab[i * 3], da = A - palLab[i * 3 + 1], db = B - palLab[i * 3 + 2];
    const d = dl * dl + da * da + db * db;
    if (d < d1) { d1 = d; i1 = i; }
  }
  // The second colour must differ from the first, or a repeated palette entry would switch dithering off.
  i2 = i1;
  let d2 = Infinity;
  for (let i = 0; i < count; i++) {
    const er = palLin[i * 3] - palLin[i1 * 3], eg = palLin[i * 3 + 1] - palLin[i1 * 3 + 1], eb = palLin[i * 3 + 2] - palLin[i1 * 3 + 2];
    if (er * er + eg * eg + eb * eb === 0) continue;
    const dl = L - palLab[i * 3], da = A - palLab[i * 3 + 1], db = B - palLab[i * 3 + 2];
    const d = dl * dl + da * da + db * db;
    if (d < d2) { d2 = d; i2 = i; }
  }

  setMix(p, i1, i2, r, g, b);
}

function setMix(p: Prepared, i1: number, i2: number, r: number, g: number, b: number): void {
  const { palLin, palLum } = p;
  const nearestIsDark = palLum[i2] >= palLum[i1];
  const dark = nearestIsDark ? i1 : i2, light = nearestIsDark ? i2 : i1;
  const ar = palLin[dark * 3], ag = palLin[dark * 3 + 1], ab = palLin[dark * 3 + 2];
  const er = palLin[light * 3] - ar, eg = palLin[light * 3 + 1] - ag, eb = palLin[light * 3 + 2] - ab;
  const len2 = WR * er * er + WG * eg * eg + WB * eb * eb;
  mix.dark = dark;
  mix.light = light;
  mix.nearestIsDark = nearestIsDark;
  mix.q = len2 > 0 ? clamp01((WR * (r - ar) * er + WG * (g - ag) * eg + WB * (b - ab) * eb) / len2) : 0;
}

function pairOfTwo(p: Prepared, r: number, g: number, b: number): void {
  const { palLab } = p;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  const d0 = (L - palLab[0]) ** 2 + (A - palLab[1]) ** 2 + (B - palLab[2]) ** 2;
  const d1 = (L - palLab[3]) ** 2 + (A - palLab[4]) ** 2 + (B - palLab[5]) ** 2;
  if (d1 < d0) setMix(p, 1, 0, r, g, b);
  else setMix(p, 0, 1, r, g, b);
}

/**
 * Ordered dithering against a palette: the lighter colour of the pair shows
 * where the pattern's threshold is below the mix. Strength below 1 pulls the
 * mix towards the pixel's closest colour, down to plain posterising at 0.
 */
export function ditherThreshold(
  src: Raster,
  palette: RGB[],
  threshold: (x: number, y: number) => number,
  strength: number,
): Raster {
  const p = prepare(src, palette);
  const { lin, out } = p;
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const i = y * src.width + x;
      mixOf(p, lin[i * 3], lin[i * 3 + 1], lin[i * 3 + 2]);
      const q = mix.nearestIsDark ? mix.q * strength : 1 - (1 - mix.q) * strength;
      write(out, i, palette[threshold(x, y) < q ? mix.light : mix.dark]);
    }
  }
  return out;
}

/** dx, dy, weight for each neighbour that receives error. */
const KERNELS: Record<'floyd-steinberg' | 'atkinson', number[]> = {
  'floyd-steinberg': [1, 0, 7 / 16, -1, 1, 3 / 16, 0, 1, 5 / 16, 1, 1, 1 / 16],
  // Atkinson hands on only six eighths of the error, which is what keeps its
  // highlights and shadows clean.
  'atkinson': [1, 0, 1 / 8, 2, 0, 1 / 8, -1, 1, 1 / 8, 0, 1, 1 / 8, 1, 1, 1 / 8, 0, 2, 1 / 8],
};

/**
 * Error diffusion, left to right and top to bottom.
 *
 * Each pixel first becomes its target: the same two-colour mix the ordered
 * modes aim for, which always lies between palette colours. Diffusing error on
 * that target, rather than on the raw pixel, matters: a colour the palette
 * cannot reach (any colour at all, on a black-and-white palette) leaves error
 * that can never be paid off, and it either piles up without limit or gets
 * clamped away and takes the picture's brightness with it.
 */
export function ditherDiffusion(
  src: Raster,
  palette: RGB[],
  kernel: 'floyd-steinberg' | 'atkinson',
  strength: number,
): Raster {
  const p = prepare(src, palette);
  const { lin, palLin, count, out, n } = p;
  const taps = KERNELS[kernel];
  const err = new Float32Array(n * 3);
  const w = src.width, h = src.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      mixOf(p, lin[i * 3], lin[i * 3 + 1], lin[i * 3 + 2]);
      const d = mix.dark * 3, l = mix.light * 3, q = mix.q;
      const r = palLin[d] + q * (palLin[l] - palLin[d]) + err[i * 3];
      const g = palLin[d + 1] + q * (palLin[l + 1] - palLin[d + 1]) + err[i * 3 + 1];
      const b = palLin[d + 2] + q * (palLin[l + 2] - palLin[d + 2]) + err[i * 3 + 2];

      let pick = 0, best = Infinity;
      for (let k = 0; k < count; k++) {
        const dr = r - palLin[k * 3], dg = g - palLin[k * 3 + 1], db = b - palLin[k * 3 + 2];
        const dist = WR * dr * dr + WG * dg * dg + WB * db * db;
        if (dist < best) { best = dist; pick = k; }
      }
      write(out, i, palette[pick]);

      const er = (r - palLin[pick * 3]) * strength;
      const eg = (g - palLin[pick * 3 + 1]) * strength;
      const eb = (b - palLin[pick * 3 + 2]) * strength;
      for (let t = 0; t < taps.length; t += 3) {
        const xx = x + taps[t], yy = y + taps[t + 1];
        if (xx < 0 || xx >= w || yy >= h) continue;
        const j = (yy * w + xx) * 3;
        err[j] += er * taps[t + 2];
        err[j + 1] += eg * taps[t + 2];
        err[j + 2] += eb * taps[t + 2];
      }
    }
  }
  return out;
}
