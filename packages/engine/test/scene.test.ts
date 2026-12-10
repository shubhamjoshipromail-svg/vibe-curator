import { describe, expect, it } from 'vitest';
import { defaultScene, validateScene } from '../src/scene';

const base = () => defaultScene({ kind: 'image', ref: 'a.png' });

describe('validateScene', () => {
  it('accepts the default scene', () => {
    expect(validateScene(base())).toEqual({ ok: true, scene: base() });
  });
  it('names the field and the value for an out-of-range grid', () => {
    const s = base(); s.dither.grid = 4000;
    const r = validateScene(s);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toContain('dither.grid must be a whole number from 16 to 1024 (got 4000)');
  });
  it('reports every problem, not just the first', () => {
    const s = base(); s.dither.strength = 2; s.motion.amount = -1;
    const r = validateScene(s);
    if (!r.ok) expect(r.errors.length).toBe(2); else throw new Error('expected failure');
  });
  it('rejects a one-colour palette and a short hex', () => {
    const s = base(); s.palette = { kind: 'custom', colors: ['#12'] };
    const r = validateScene(s);
    if (!r.ok) {
      expect(r.errors).toContain('palette.colors needs 2 to 16 colours (got 1)');
      expect(r.errors).toContain('palette.colors[0] must look like #rrggbb (got "#12")');
    } else throw new Error('expected failure');
  });
  it('rejects non-objects and wrong versions', () => {
    expect(validateScene(null).ok).toBe(false);
    expect(validateScene({ ...base(), version: 2 }).ok).toBe(false);
  });
  it('rejects a param whose value is outside its own min and max', () => {
    const s = base();
    s.effects = [{ name: 'x', glsl: 'vec4 effect(vec2 uv, vec4 src){return src;}', intensity: 1, enabled: true,
      params: [{ label: 'A', min: 0, max: 1, value: 3 }] }];
    expect(validateScene(s).ok).toBe(false);
  });
});
