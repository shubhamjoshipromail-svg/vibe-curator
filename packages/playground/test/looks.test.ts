import { expect, it } from 'vitest';
import { defaultScene, validateScene } from '@vibe-curator/engine';
import { LOOKS } from '../src/looks';

it('has seven looks that all produce valid scenes and touch only dither and palette', () => {
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  expect(LOOKS.length).toBe(7);
  for (const look of LOOKS) {
    const s = look.apply(base);
    expect(validateScene(s).ok).toBe(true);
    expect(s.motion).toEqual(base.motion); expect(s.effects).toEqual(base.effects); expect(s.source).toEqual(base.source);
  }
});
it('does not change the scene it was given', () => {
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  LOOKS[2].apply(base);
  expect(base).toEqual(defaultScene({ kind: 'image', ref: 'a.png' }));
});
