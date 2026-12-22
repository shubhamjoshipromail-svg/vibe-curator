import { describe, expect, it } from 'vitest';
import { defaultScene, validateScene } from '@vibe-curator/engine';
import { bringToLife } from '../src/alive';

describe('a new picture', () => {
  it('starts moving by itself, gently, and stays a valid scene', () => {
    const s = bringToLife(defaultScene({ kind: 'image', ref: 'cat.jpg' }));
    expect(s.motion.kind).toBe('drift');
    expect(s.motion.amount).toBeGreaterThan(0.01);
    expect(s.motion.amount).toBeLessThanOrEqual(0.03);
    expect(validateScene(s).ok).toBe(true);
  });
  it('leaves a clip alone: it moves already', () => {
    const v = defaultScene({ kind: 'video', ref: 'a.mp4' });
    expect(bringToLife(v)).toEqual(v);
  });
});
