import { expect, it } from 'vitest';
import { rgbToHex } from '../src/color';
import { extractPalette, rampOf8, resolvePalette, PRESET_PALETTES } from '../src/palette';
import { PRESET_PALETTE_NAMES } from '../src/scene';

const solid = (w: number, h: number, px: (x: number) => number[]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set(px(i % w), i * 4);
  return { width: w, height: h, data };
};
it('extracts red and blue from a half-and-half image', () => {
  const img = solid(8, 8, (x) => (x < 4 ? [255, 0, 0, 255] : [0, 0, 255, 255]));
  expect(extractPalette(img, 2).map(rgbToHex).sort()).toEqual(['#0000ff', '#ff0000']);
});
it('pads a single-colour image to two colours', () => {
  expect(extractPalette(solid(4, 4, () => [10, 10, 10, 255]), 4).length).toBe(2);
});
it('treats transparent pixels as black, the way the renderer shows them', () => {
  const img = solid(8, 8, (x) => (x < 3 ? [255, 0, 0, 255] : x < 6 ? [0, 0, 255, 255] : [0, 255, 0, 0]));
  expect(extractPalette(img, 3).map(rgbToHex).sort()).toEqual(['#000000', '#0000ff', '#ff0000']);
});
it('resolves presets and makes an 8-step ramp, dark to light', () => {
  expect(resolvePalette({ kind: 'preset', name: 'mono' })).toEqual([[0, 0, 0], [255, 255, 255]]);
  const ramp = rampOf8(resolvePalette({ kind: 'preset', name: 'dusk8' }));
  expect(ramp.length).toBe(8); expect(ramp[0]).toEqual([13, 11, 30]); expect(ramp[7]).toEqual([255, 255, 255]);
});
it('offers exactly the preset names that validation accepts', () => {
  expect(Object.keys(PRESET_PALETTES).sort()).toEqual([...PRESET_PALETTE_NAMES].sort());
});
it('falls back to mono for an auto palette with no source', () => {
  expect(resolvePalette({ kind: 'auto', count: 8 })).toEqual([[0, 0, 0], [255, 255, 255]]);
});
it('keeps a small accent that sharing colours out by area would lose', () => {
  // A storm sky from black to white, with 2% dark red: a lighthouse's bands.
  const img = solid(500, 40, (x) => (x < 10 ? [140, 40, 36, 255] : [(x - 10) * 0.5, (x - 10) * 0.51, (x - 10) * 0.52, 255]));
  const near = (c: number[]) => Math.hypot(c[0] - 140, c[1] - 40, c[2] - 36);
  const palette = extractPalette(img, 8);
  expect(palette.length).toBe(8);
  expect(Math.min(...palette.map(near))).toBeLessThan(12);
});
it('leaves a picture with no accents as it was, and gives none to a few strays', () => {
  const grey = (x: number) => [x % 250, x % 250, x % 250, 255];
  const plain = extractPalette(solid(1000, 4, grey), 8);
  expect(plain.every((c) => c[0] === c[1] && c[1] === c[2])).toBe(true);
  const stray = extractPalette(solid(1000, 4, (x) => (x === 7 ? [60, 0, 60, 255] : grey(x))), 8);
  expect(stray.every((c) => Math.abs(c[0] - c[1]) < 12)).toBe(true);
});
