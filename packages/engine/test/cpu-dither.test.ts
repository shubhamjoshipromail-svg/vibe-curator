import { expect, it } from 'vitest';
import { rgbToHex, srgbToLinear, type RGB } from '../src/color';
import { ditherDiffusion, ditherThreshold } from '../src/dither/cpu';
import { makeThreshold } from '../src/dither/threshold';
import { resolvePalette, type Raster } from '../src/palette';

const MONO: RGB[] = [[0, 0, 0], [255, 255, 255]];
const grey = (w: number, h: number, v: number, a = 255): Raster => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([v, v, v, a], i * 4);
  return { width: w, height: h, data };
};
const lum = (r: Raster) => Array.from({ length: r.width * r.height }, (_, i) => r.data[i * 4]);

it('dithers 2x2 grey 120 (19% light) with Bayer 2 into one white pixel of four', () => {
  const t = makeThreshold({ mode: 'bayer2', grid: 16, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(2, 2, 120), MONO, t, 1))).toEqual([255, 0, 0, 0]);
});
it('with strength 0 picks the nearest colour everywhere', () => {
  const t = makeThreshold({ mode: 'bayer8', grid: 16, strength: 0, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(4, 4, 200), MONO, t, 0))).toEqual(new Array(16).fill(255));
});
it('Floyd-Steinberg pushes the error right: grey 200, 2x1, becomes white then black', () => {
  expect(lum(ditherDiffusion(grey(2, 1, 200), MONO, 'floyd-steinberg', 1))).toEqual([255, 0]);
});
it('leaves flat black and flat white untouched for both kernels', () => {
  for (const k of ['floyd-steinberg', 'atkinson'] as const) {
    expect(lum(ditherDiffusion(grey(5, 5, 0), MONO, k, 1))).toEqual(new Array(25).fill(0));
    expect(lum(ditherDiffusion(grey(5, 5, 255), MONO, k, 1))).toEqual(new Array(25).fill(255));
  }
});
it('treats transparent pixels as black and writes opaque output', () => {
  const out = ditherDiffusion(grey(3, 3, 255, 0), MONO, 'atkinson', 1);
  expect(lum(out)).toEqual(new Array(9).fill(0));
  expect(out.data[3]).toBe(255);
  const t = makeThreshold({ mode: 'bayer4', grid: 16, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(3, 3, 255, 0), MONO, t, 0))).toEqual(new Array(9).fill(0));
});
it('only ever outputs palette colours', () => {
  const pal = resolvePalette({ kind: 'preset', name: 'dusk8' });
  const data = new Uint8ClampedArray(16 * 16 * 4);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) data.set([x * 16, y * 16, 128, 255], (y * 16 + x) * 4);
  const img = { width: 16, height: 16, data };
  const hexes = new Set(pal.map(rgbToHex));
  const out = ditherDiffusion(img, pal, 'floyd-steinberg', 1);
  for (let i = 0; i < 256; i++) expect(hexes.has(rgbToHex([out.data[i * 4], out.data[i * 4 + 1], out.data[i * 4 + 2]]))).toBe(true);
});
it('preserves average light: grey 188 is half light, so Bayer 4 makes exactly half the pixels white', () => {
  const t = makeThreshold({ mode: 'bayer4', grid: 16, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(16, 16, 188), MONO, t, 1)).filter((v) => v === 255).length).toBe(128);
});
it('leaves pure black and pure white alone under a pattern', () => {
  const t = makeThreshold({ mode: 'bayer8', grid: 16, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(8, 8, 0), MONO, t, 1))).toEqual(new Array(64).fill(0));
  expect(lum(ditherThreshold(grey(8, 8, 255), MONO, t, 1))).toEqual(new Array(64).fill(255));
});
it('preserves average light under Floyd-Steinberg: grey 188 comes out close to half white', () => {
  const white = lum(ditherDiffusion(grey(32, 32, 188), MONO, 'floyd-steinberg', 1)).filter((v) => v === 255).length;
  expect(white).toBeGreaterThan(1024 * 0.45);
  expect(white).toBeLessThan(1024 * 0.55);
});

const flat = (w: number, h: number, c: RGB): Raster => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([c[0], c[1], c[2], 255], i * 4);
  return { width: w, height: h, data };
};
const whiteShare = (r: Raster) => lum(r).filter((v) => v === 255).length / (r.width * r.height);
const luminance = (c: RGB) => 0.2126 * srgbToLinear(c[0] / 255) + 0.7152 * srgbToLinear(c[1] / 255) + 0.0722 * srgbToLinear(c[2] / 255);

it('gives a colour the share of white that matches its luminance, in every mode', () => {
  for (const c of [[200, 60, 50], [230, 200, 40], [255, 0, 0], [0, 255, 0], [0, 0, 255], [30, 60, 160]] as RGB[]) {
    const want = luminance(c);
    const bayer = makeThreshold({ mode: 'bayer8', grid: 64, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
    expect(whiteShare(ditherThreshold(flat(64, 64, c), MONO, bayer, 1)), `bayer ${c}`).toBeCloseTo(want, 1);
    expect(whiteShare(ditherDiffusion(flat(64, 64, c), MONO, 'floyd-steinberg', 1)), `fs ${c}`).toBeCloseTo(want, 1);
  }
});
it('keeps Atkinson near the other modes on colour, allowing for its usual contrast', () => {
  const c: RGB = [230, 200, 40];
  const share = whiteShare(ditherDiffusion(flat(64, 64, c), MONO, 'atkinson', 1));
  expect(Math.abs(share - luminance(c))).toBeLessThan(0.2);
});
it('halftone dots cover the share of the cell that the light calls for', () => {
  for (const [angle, cell] of [[0, 7.3], [45, 8]]) {
    const t = makeThreshold({ mode: 'halftone', grid: 96, strength: 1, animate: 0, cell, angle }, 0);
    for (const [g, want] of [[99, 0.125], [137, 0.25], [188, 0.5], [225, 0.75]] as Array<[number, number]>) {
      expect(Math.abs(whiteShare(ditherThreshold(grey(96, 96, g), MONO, t, 1)) - want), `angle ${angle} grey ${g}`).toBeLessThan(0.04);
    }
  }
});
it('keeps one dot polarity across the tonal range: light dots grow from the same centres', () => {
  const t = makeThreshold({ mode: 'halftone', grid: 96, strength: 1, animate: 0, cell: 8, angle: 0 }, 0);
  const dark = lum(ditherThreshold(grey(16, 16, 99), MONO, t, 1));
  const light = lum(ditherThreshold(grey(16, 16, 225), MONO, t, 1));
  dark.forEach((v, i) => { if (v === 255) expect(light[i]).toBe(255); });
});
it('still dithers when the palette repeats a colour', () => {
  const t = makeThreshold({ mode: 'bayer8', grid: 64, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  const share = whiteShare(ditherThreshold(grey(64, 64, 99), [[0, 0, 0], [0, 0, 0], [255, 255, 255]], t, 1));
  expect(share).toBeCloseTo(0.125, 1);
});
