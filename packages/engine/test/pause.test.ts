import { describe, expect, it } from 'vitest';
import { enoughFrames } from '../src/export';

describe('a recording that ran too slowly', () => {
  it('is refused rather than handed over as a slideshow', () => {
    expect(() => enoughFrames(13, 12, 30)).toThrow(/13 frames.*front/s);
    expect(() => enoughFrames(355, 12, 30)).not.toThrow();
    expect(() => enoughFrames(150, 12, 30)).not.toThrow();
  });
});
