import { expect, it } from 'vitest';
import { BLUE_NOISE_64 } from '../src/dither/blue-noise-64';
import { bayerMatrix, frameOffset, makeThreshold, spreadFor } from '../src/dither/threshold';

it('gives the 2x2 Bayer thresholds', () => {
  expect(Array.from(bayerMatrix(2))).toEqual([0.125, 0.625, 0.875, 0.375]);
});
it('uses every Bayer 8 rank once', () => {
  const m = Array.from(bayerMatrix(8)).map((v) => Math.round(v * 64 - 0.5)).sort((a, b) => a - b);
  expect(m).toEqual(Array.from({ length: 64 }, (_, i) => i));
});
it('gives full spread to a two-colour palette and less to sixteen', () => {
  expect(spreadFor(2, 1)).toBeCloseTo(1, 5);
  expect(spreadFor(16, 1)).toBeCloseTo(0.5, 2);
  expect(spreadFor(2, 0)).toBe(0);
});
it('holds the pattern still when animate is 0 and moves it otherwise', () => {
  expect(frameOffset(10, 0)).toBe(0);
  expect(frameOffset(1, 0.5)).toBe(12);
});
it('has a flat histogram in the blue-noise table', () => {
  const counts = new Array(256).fill(0);
  BLUE_NOISE_64.forEach((v) => counts[v]++);
  expect(BLUE_NOISE_64.length).toBe(4096);
  expect(counts.every((c) => c === 16)).toBe(true);
});
it('is blue: 8x8 block means vary far less than in a shuffled copy', () => {
  const blockVariance = (a: ArrayLike<number>) => {
    const means: number[] = [];
    for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) {
      let sum = 0;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) sum += a[(by * 8 + y) * 64 + bx * 8 + x];
      means.push(sum / 64);
    }
    const mean = means.reduce((s, v) => s + v, 0) / means.length;
    return means.reduce((s, v) => s + (v - mean) ** 2, 0) / means.length;
  };
  const shuffled = Array.from(BLUE_NOISE_64);
  let seed = 12345;
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  expect(blockVariance(BLUE_NOISE_64)).toBeLessThan(blockVariance(shuffled) / 4);
});
it('halftone threshold is lowest at a cell centre', () => {
  const t = makeThreshold({ mode: 'halftone', grid: 320, strength: 1, animate: 0, cell: 8, angle: 0 }, 0);
  expect(t(4, 4)).toBeLessThan(t(0, 0));
});
it('reads the Bayer pattern at the pixel when still, and shifted when animated', () => {
  const still = makeThreshold({ mode: 'bayer2', grid: 320, strength: 1, animate: 0, cell: 6, angle: 45 }, 5);
  expect([still(0, 0), still(1, 0), still(0, 1), still(1, 1)]).toEqual([0.125, 0.625, 0.875, 0.375]);
  const moving = makeThreshold({ mode: 'bayer2', grid: 320, strength: 1, animate: 1, cell: 6, angle: 45 }, 1 / 24);
  expect(moving(0, 0)).toBe(0.375); // frame 1 shifts by (7, 13), which is (1, 1) on a 2x2 tile
});
it('gives 0.5 everywhere for modes without a pattern', () => {
  const t = makeThreshold({ mode: 'atkinson', grid: 320, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(t(3, 9)).toBe(0.5);
});
