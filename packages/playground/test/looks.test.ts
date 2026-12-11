import { expect, it } from 'vitest';
import { defaultScene, validateScene } from '@vibe-curator/engine';
import { LOOKS } from '../src/looks';

it('has eleven looks that all produce valid scenes and leave the source and motion alone', () => {
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  expect(LOOKS.length).toBe(11);
  for (const look of LOOKS) {
    const s = look.apply(base);
    expect(validateScene(s).ok).toBe(true);
    expect(s.motion).toEqual(base.motion); expect(s.source).toEqual(base.source);
    expect(look.help.length).toBeGreaterThan(10);
  }
  for (const id of ['bayer-1bit', 'blue-mono', 'newsprint', 'atkinson', 'dusk', 'moss', 'auto']) {
    expect(LOOKS.find((l) => l.id === id)!.apply(base).effects).toEqual(base.effects);
  }
});
it('does not change the scene it was given', () => {
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  LOOKS[2].apply(base);
  expect(base).toEqual(defaultScene({ kind: 'image', ref: 'a.png' }));
});
