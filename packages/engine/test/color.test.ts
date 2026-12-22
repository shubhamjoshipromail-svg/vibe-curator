import { expect, it } from 'vitest';
import { hexToRgb, nearestIndex, rgbToHex, srgbToOklab } from '../src/color';

it('converts white and red to OKLab', () => {
  const w = srgbToOklab(1, 1, 1);
  expect(w[0]).toBeCloseTo(1, 3); expect(w[1]).toBeCloseTo(0, 3); expect(w[2]).toBeCloseTo(0, 3);
  const r = srgbToOklab(1, 0, 0);
  expect(r[0]).toBeCloseTo(0.628, 2); expect(r[1]).toBeCloseTo(0.225, 2); expect(r[2]).toBeCloseTo(0.126, 2);
});
it('round-trips hex', () => { expect(rgbToHex(hexToRgb('#7fa650'))).toBe('#7fa650'); });
it('picks the nearer of black and white', () => {
  const pal = [srgbToOklab(0, 0, 0), srgbToOklab(1, 1, 1)];
  expect(nearestIndex(srgbToOklab(0.2, 0.2, 0.2), pal)).toBe(0);
  expect(nearestIndex(srgbToOklab(0.8, 0.8, 0.8), pal)).toBe(1);
});
