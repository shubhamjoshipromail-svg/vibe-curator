import { describe, expect, it } from 'vitest';
import { defaultScene } from '@vibe-curator/engine';
import { clipPlan, flipTo, lookAt, typedSoFar, wrapWords } from '../src/clip';

describe('a clip made for sharing', () => {
  it('shows the scene as it is, flips through three other looks, and ends as it began', () => {
    const plan = clipPlan('cinematic', 12);
    expect(plan.map((s) => s.look)).toEqual(['', 'bayer-1bit', 'dusk', 'moss', '']);
    expect(plan[0].from).toBe(0);
    expect(plan[plan.length - 1].to).toBe(12);
    for (let i = 1; i < plan.length; i++) expect(plan[i].from).toBe(plan[i - 1].to);
    // The scene itself gets the most time: long enough to read the sentence over it.
    expect(plan[0].to).toBeGreaterThanOrEqual(5);
    for (const s of plan.slice(1, 4)) expect(s.to - s.from).toBeGreaterThanOrEqual(1.5);
  });
  it('is never too short to hold the sentence and three looks', () => {
    const plan = clipPlan('cinematic', 3);
    expect(plan[plan.length - 1].to).toBe(9);
    expect(plan[0].to).toBeGreaterThan(2.5);
  });
  it('never flips to the look the scene already wears', () => {
    expect(clipPlan('dusk', 12).map((s) => s.look)).toEqual(['', 'bayer-1bit', 'moss', 'newsprint', '']);
  });
  it('knows which look is on screen at any moment', () => {
    const plan = clipPlan('cinematic', 12);
    expect(lookAt(plan, 0)).toBe('');
    expect(lookAt(plan, plan[1].from + 0.01)).toBe('bayer-1bit');
    expect(lookAt(plan, 11.99)).toBe('');
    expect(lookAt(plan, 99)).toBe('');
  });
  it('types the sentence on, finished well before the looks start', () => {
    const text = 'Fireflies over a pond at night';
    expect(typedSoFar(text, 0)).toBe('');
    expect(typedSoFar(text, 0.5).length).toBeGreaterThan(0);
    expect(typedSoFar(text, 0.5).length).toBeLessThan(text.length);
    expect(typedSoFar(text, 3)).toBe(text);
    // A long sentence types faster, never later.
    expect(typedSoFar('x'.repeat(200), 3)).toBe('x'.repeat(200));
  });
  it('breaks a sentence into lines at spaces', () => {
    expect(wrapWords('A cat asleep on a windowsill while it rains', 20)).toEqual(['A cat asleep on a', 'windowsill while it', 'rains']);
    expect(wrapWords('', 20)).toEqual([]);
    expect(wrapWords('supercalifragilisticexpialidocious', 10)).toEqual(['supercalifragilisticexpialidocious']);
  });
  it('gives a two-colour look more light, and leaves a colour look alone', () => {
    const scene = defaultScene({ kind: 'generated', ref: 'x' });
    expect(flipTo(scene, 'bayer-1bit').tone?.brightness ?? 0).toBeGreaterThanOrEqual(0.3);
    expect(flipTo(scene, 'dusk').tone).toEqual(scene.tone);
    expect(flipTo(scene, 'dusk').palette).toEqual({ kind: 'preset', name: 'dusk8' });
  });
});

describe('what the clip says', () => {
  it('claims a sentence and code only for a scene that was made that way', async () => {
    const { clipWords } = await import('../src/clip');
    expect(clipWords('generated')).toEqual({ top: 'I TYPED ONE SENTENCE', bottom: 'DRAWN LIVE BY CODE. NOT A VIDEO.' });
    for (const kind of ['image', 'video', 'procedural'] as const) expect(Object.values(clipWords(kind)).join(' ')).not.toMatch(/SENTENCE|NOT A VIDEO|BY CODE/);
  });
});
