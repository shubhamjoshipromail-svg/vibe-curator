import { expect, it } from 'vitest';
import { EngineError, defaultPngScale, energyAt, fitSource, gridSize } from '../src/renderer';

it('keeps the grid inside the canvas and follows its aspect', () => {
  expect(gridSize(320, 1280, 720)).toEqual({ width: 320, height: 180 });
  expect(gridSize(1024, 400, 400)).toEqual({ width: 400, height: 400 });
  expect(gridSize(16, 4000, 10)).toEqual({ width: 16, height: 1 });
});
it('downsizes an 8000x6000 source to fit 4096', () => {
  expect(fitSource(8000, 6000, 4096)).toEqual({ width: 4096, height: 3072 });
  expect(fitSource(800, 600, 4096)).toEqual({ width: 800, height: 600 });
});
it('exports PNGs at least 1600 wide by whole-pixel scaling', () => {
  expect(defaultPngScale(320)).toBe(5);
  expect(defaultPngScale(1024)).toBe(2);
});
it('explains a missing WebGL2 in plain words', () => {
  const e = new EngineError('webgl2-unavailable');
  expect(e.code).toBe('webgl2-unavailable');
  expect(e.message).toBe('This browser does not support WebGL2, which Vibe Curator needs to render.');
});
it('keeps energy between 0.25 and 0.75', () => {
  for (const t of [0, 30, 60, 90, 120]) { expect(energyAt(t)).toBeGreaterThanOrEqual(0.25); expect(energyAt(t)).toBeLessThanOrEqual(0.75); }
});
