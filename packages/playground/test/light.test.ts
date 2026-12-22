import { describe, expect, it } from 'vitest';
import { defaultScene } from '@vibe-curator/engine';
import { LOOKS, isLookTone } from '../src/looks';
import { liftFor, meanLight, needsLight, probeScene } from '../src/light';

const wearing = (id: string) => LOOKS.find((l) => l.id === id)!.apply(defaultScene({ kind: 'image', ref: 'x' }));

describe('light for dark pictures in a few fixed colours', () => {
  it('is for looks with fixed colours that set no tone of their own', () => {
    expect(['bayer-1bit', 'blue-mono', 'newsprint', 'atkinson', 'dusk', 'moss'].every((id) => needsLight(wearing(id)))).toBe(true);
    expect(['cinematic', 'auto', 'neon', 'text'].some((id) => needsLight(wearing(id)))).toBe(false);
    expect(needsLight({ ...wearing('bayer-1bit'), tone: { brightness: 0.1, contrast: 0 } })).toBe(false);
  });
  it('lifts a dark picture, more the darker it is, and leaves a bright one alone', () => {
    expect(liftFor(0.5, 2)).toBeNull();
    const dim = liftFor(0.1, 2)!, dark = liftFor(0.02, 2)!;
    expect(dim.brightness).toBeGreaterThan(0);
    expect(dark.brightness).toBeGreaterThan(dim.brightness);
    expect(liftFor(0, 2)!.brightness).toBeLessThanOrEqual(0.6);
    expect(liftFor(0.0001, 2)!.brightness).toBeLessThanOrEqual(0.6);
  });
  it('lifts less when there are more colours to show the dark with', () => {
    expect(liftFor(0.05, 8)!.brightness).toBeLessThan(liftFor(0.05, 2)!.brightness);
    expect(liftFor(0.2, 8)).toBeNull();
  });
  it('knows a tone a look brought with it, so it leaves with that look', () => {
    expect(isLookTone(wearing('text').tone)).toBe(true);
    expect(isLookTone({ brightness: 0.4, contrast: 0 })).toBe(false);
    expect(isLookTone(undefined)).toBe(false);
  });
  it('measures the picture itself, without its look or effects', () => {
    const s = probeScene(wearing('neon'));
    expect(s.effects.every((e) => !e.enabled)).toBe(true);
    expect(s.palette).toEqual({ kind: 'preset', name: 'greys4' });
    expect(meanLight({ width: 2, height: 1, data: new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]) })).toBeCloseTo(0.5);
  });
});
