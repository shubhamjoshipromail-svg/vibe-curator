import { expect, it } from 'vitest';
import { applyToneToRaster, toneChannel } from '../src/tone';
import { defaultScene, loopSeconds, validateScene } from '../src/scene';
import { makeThreshold } from '../src/dither/threshold';

it('leaves a channel alone when tone is neutral', () => {
  for (const c of [0, 0.2, 0.5, 1]) expect(toneChannel(c, { brightness: 0, contrast: 0 })).toBe(c);
});
it('brightness lifts shadows without clipping white or lifting black', () => {
  const t = { brightness: 0.5, contrast: 0 };
  expect(toneChannel(0.2, t)).toBeGreaterThan(0.3);
  expect(toneChannel(0, t)).toBe(0);
  expect(toneChannel(1, t)).toBe(1);
  expect(toneChannel(0.5, { brightness: -0.5, contrast: 0 })).toBeLessThan(0.4);
});
it('contrast pushes tones away from the middle', () => {
  const t = { brightness: 0, contrast: 0.5 };
  expect(toneChannel(0.25, t)).toBeLessThan(0.25);
  expect(toneChannel(0.75, t)).toBeGreaterThan(0.75);
  expect(toneChannel(0.5, t)).toBeCloseTo(0.5, 6);
});
it('tones a raster after compositing it on black', () => {
  const data = new Uint8ClampedArray([100, 100, 100, 255, 200, 200, 200, 0]);
  const out = applyToneToRaster({ width: 2, height: 1, data }, { brightness: 0.5, contrast: 0 });
  expect(out.data[0]).toBeGreaterThan(100);
  expect(Array.from(out.data.slice(4))).toEqual([0, 0, 0, 255]);
});
it('validates tone when a scene has one, and accepts scenes without it', () => {
  const s = defaultScene({ kind: 'image', ref: 'a.png' });
  expect(s.tone).toEqual({ brightness: 0, contrast: 0 });
  const bad = { ...s, tone: { brightness: 3, contrast: 0 } };
  const r = validateScene(bad);
  if (!r.ok) expect(r.errors).toContain('tone.brightness must be a number from -1 to 1 (got 3)'); else throw new Error('expected failure');
  const { tone: _tone, ...without } = s;
  expect(validateScene(without).ok).toBe(true);
});
it('gives a loop length that brings motion back to its start', () => {
  const s = defaultScene({ kind: 'image', ref: 'a.png' });
  expect(loopSeconds(s)).toBe(4);
  s.motion = { kind: 'flow', amount: 0.03, speed: 2 };
  expect(loopSeconds(s)).toBeCloseTo(Math.PI, 5);
  s.motion = { kind: 'drift', amount: 0.03, speed: 2 };
  expect(loopSeconds(s)).toBeCloseTo(2 * Math.PI, 5);
  s.motion.speed = 0.1;
  expect(loopSeconds(s)).toBe(8);
});
it('wraps the animated pattern instead of growing without limit', () => {
  const d = { mode: 'bayer8' as const, grid: 320, strength: 1, animate: 1, cell: 6, angle: 45 };
  const a = makeThreshold(d, 0), b = makeThreshold(d, 64 / 24), far = makeThreshold(d, 1e9);
  expect(b(3, 5)).toBe(a(3, 5));
  expect(Number.isFinite(far(3, 5))).toBe(true);
  expect(makeThreshold(d, -5)(3, 5)).toBeGreaterThan(0);
});
it('has enough reach to bring a dark picture into the midtones', () => {
  expect(toneChannel(0.1, { brightness: 0.6, contrast: 0 })).toBeGreaterThan(0.45);
});
it('brightens before adding contrast, so contrast cannot crush a dark picture that was just lifted', () => {
  expect(toneChannel(0.1, { brightness: 0.6, contrast: 0.2 })).toBeGreaterThan(0.4);
});
