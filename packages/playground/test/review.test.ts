import { describe, expect, it } from 'vitest';
import { frameStats, statNotes } from '../src/ai/review';
import { createGeneratedScene } from '../src/ai/effect-gen';

const frame = (w: number, h: number, fill: (x: number, y: number) => number) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fill(x, y); data.set([v, v, v, 255], (y * w + x) * 4); }
  return { width: w, height: h, data };
};

describe('measuring a scene before a model looks at it', () => {
  it('reports brightness, how much of the frame is empty, and how much moves', () => {
    const a = frame(8, 8, (x) => (x < 4 ? 0 : 255));
    const b = frame(8, 8, (x) => (x < 2 ? 0 : 255));
    const s = frameStats([a, b]);
    expect(s.brightness).toBeCloseTo(0.5, 1);
    expect(s.dark).toBeCloseTo(0.5, 1);
    expect(s.moving).toBeCloseTo(0.25, 2);
  });
  it('says so in plain words when a scene is too dark, empty or still', () => {
    const black = frame(8, 8, () => 5);
    const notes = statNotes(frameStats([black, black]));
    expect(notes).toMatch(/very dark/);
    expect(notes).toMatch(/Nothing .* moves/);
    expect(statNotes(frameStats([frame(8, 8, (x) => x * 30), frame(8, 8, (x) => 255 - x * 30)]))).toMatch(/No problems measured/);
  });
});

describe('letting the model see its scene', () => {
  const answer = (glsl: string, notes = '') => JSON.stringify({ name: 'pond', notes, glsl, params: [] });
  it('shows it the frames and takes the improved code, for each round', async () => {
    const asked: Array<{ user: string; image?: unknown }> = [];
    const replies = [answer('vec4 scene(vec2 uv){ return vec4(0.1); }'), answer('vec4 scene(vec2 uv){ return vec4(0.2); }', 'rain fell upward'), answer('vec4 scene(vec2 uv){ return vec4(0.3); }')];
    const looked: string[] = [];
    const out = await createGeneratedScene({ prompt: 'a pond' }, {
      ask: async (_s, user, image) => { asked.push({ user, image }); return replies.shift()!; },
      check: () => ({ ok: true, log: '' }),
      look: async (g) => { looked.push(g.glsl); return { image: { mime: 'image/jpeg', base64: 'AA==' }, notes: 'Mean brightness 0.05: very dark.' }; },
      rounds: 2,
    });
    expect(looked).toEqual(['vec4 scene(vec2 uv){ return vec4(0.1); }', 'vec4 scene(vec2 uv){ return vec4(0.2); }']);
    expect(asked[1].image).toEqual({ mime: 'image/jpeg', base64: 'AA==' });
    expect(asked[1].user).toMatch(/a pond[\s\S]*very dark[\s\S]*vec4\(0\.1\)/);
    expect(out.generator.glsl).toContain('vec4(0.3)');
    expect(out.reviews).toBe(2);
  });
  it('reports each draft and each look as it happens, so the page can show the making of it', async () => {
    const replies = [answer('vec4 scene(vec2 uv){ return vec4(0.1); }', 'a still pond'), answer('vec4 scene(vec2 uv){ return vec4(0.2); }', 'rain fell upward'), answer('vec4 scene(vec2 uv){ return vec4(0.3); }', 'the moon had no reflection')];
    const steps: string[] = [];
    await createGeneratedScene({ prompt: 'a pond' }, {
      ask: async () => replies.shift()!,
      check: () => ({ ok: true, log: '' }),
      look: async () => ({ image: { mime: 'image/jpeg', base64: 'AA==' }, notes: 'fine' }),
      rounds: 2,
      onStep: (step) => steps.push(step.kind === 'draft' ? `draft ${step.number}: ${step.notes}` : `look ${step.number}: ${step.image.base64}`),
    });
    expect(steps).toEqual(['draft 1: a still pond', 'look 1: AA==', 'draft 2: rain fell upward', 'look 2: AA==', 'draft 3: the moon had no reflection']);
  });
  it('keeps the last version that worked when a revision does not compile or the look fails', async () => {
    const replies = [answer('vec4 scene(vec2 uv){ return vec4(0.1); }'), answer('broken'), answer('still broken')];
    const out = await createGeneratedScene({ prompt: 'a pond' }, {
      ask: async () => replies.shift()!,
      check: (glsl) => ({ ok: !glsl.includes('broken'), log: 'ERROR' }),
      look: async () => ({ image: { mime: 'image/jpeg', base64: 'AA==' }, notes: '' }),
      rounds: 1,
    });
    expect(out.generator.glsl).toContain('vec4(0.1)');
    const failing = await createGeneratedScene({ prompt: 'a pond' }, {
      ask: async () => answer('vec4 scene(vec2 uv){ return vec4(0.5); }'),
      check: () => ({ ok: true, log: '' }),
      look: async () => { throw new Error('no canvas'); },
      rounds: 2,
    });
    expect(failing.generator.glsl).toContain('vec4(0.5)');
  });
});
