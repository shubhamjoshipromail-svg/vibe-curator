import { describe, expect, it } from 'vitest';
import { applyEdits, findColours, findNumbers, setColour, setNumber } from '../src/knobs';

const CODE = `// a pond
const float GLOW_SIZE = 0.030; // how wide each firefly's glow is
const float FLY_COUNT=14.0;
const float LINE = -0.1;
const int STEPS = 8;
vec3 world(vec2 q){
  vec3 col = mix(vec3(0.04,0.06,0.15), vec3(0.20, 0.26, 0.45), q.y);
  col += vec3(1.0,0.9,0.4) * exp(-length(q) / GLOW_SIZE);
  col += vec3(1.0,0.9,0.4) * 0.2;
  float h = fract(sin(dot(q, vec2(12.9898,78.233))) * 43758.5453);
  return col + vec3(12.9898, 78.233, 37.719) * 0.0 + vec3(h);
}
vec4 scene(vec2 uv){ return vec4(world(uv), 1.0); }`;

describe('the numbers a scene names', () => {
  it('become sliders, labelled by their comment or their name', () => {
    const n = findNumbers(CODE);
    expect(n.map((k) => [k.name, k.label, k.value])).toEqual([
      ['GLOW_SIZE', "How wide each firefly's glow is", 0.03],
      ['FLY_COUNT', 'Fly count', 14],
      ['LINE', 'Line', -0.1],
    ]);
    // A range a person can use: around the value, never collapsed, keeping its sign.
    expect(n[0].min).toBe(0); expect(n[0].max).toBeCloseTo(0.09);
    expect(n[2].min).toBeCloseTo(-0.3); expect(n[2].max).toBe(0);
  });
  it('are changed in the code itself, leaving everything else as it was', () => {
    const next = setNumber(CODE, 'GLOW_SIZE', 0.0125);
    expect(next).toContain("const float GLOW_SIZE = 0.0125; // how wide each firefly's glow is");
    expect(next.replace('0.0125', '0.030')).toBe(CODE);
    expect(setNumber(CODE, 'FLY_COUNT', 20)).toContain('const float FLY_COUNT=20.0;');
    expect(setNumber(CODE, 'NOPE', 1)).toBe(CODE);
  });
});

describe('the colours a scene uses', () => {
  it('are found once each, most used first, and things that are not colours are left out', () => {
    const c = findColours(CODE);
    expect(c.map((k) => [k.hex, k.uses])).toEqual([['#ffe666', 2], ['#0a0f26', 1], ['#334273', 1]]);
  });
  it('are changed everywhere that colour is written', () => {
    const next = setColour(CODE, '#ffe666', '#80ff00');
    expect(next.match(/vec3\(0\.502, 1\.0, 0\.0\)/g)?.length).toBe(2);
    expect(next).toContain('vec3(0.04,0.06,0.15)');
    expect(findColours(next)[0].hex).toBe('#80ff00');
    expect(setColour(CODE, '#123456', '#ffffff')).toBe(CODE);
  });
});

describe('small edits to the code', () => {
  it('replace one piece and leave the rest, so nothing is redone', () => {
    const out = applyEdits(CODE, [{ find: 'exp(-length(q) / GLOW_SIZE)', replace: 'exp(-length(q) / (GLOW_SIZE * 0.5))' }, { find: 'const int STEPS = 8;', replace: 'const int STEPS = 6;' }]);
    expect(out.ok).toBe(true);
    if (out.ok) { expect(out.glsl).toContain('(GLOW_SIZE * 0.5)'); expect(out.glsl).toContain('STEPS = 6'); expect(out.glsl.length).toBe(CODE.length + '( * 0.5)'.length); }
  });
  it('refuse an edit that does not match exactly one place, and say which', () => {
    const missing = applyEdits(CODE, [{ find: 'not in the code', replace: 'x' }]);
    expect(missing).toEqual({ ok: false, error: expect.stringMatching(/edit 1.*not found/i) });
    const twice = applyEdits(CODE, [{ find: 'vec3(1.0,0.9,0.4)', replace: 'vec3(1.0)' }]);
    expect(twice).toEqual({ ok: false, error: expect.stringMatching(/edit 1.*2 places/i) });
    expect(applyEdits(CODE, []).ok).toBe(false);
    expect(applyEdits(CODE, [{ find: '', replace: 'x' }]).ok).toBe(false);
  });
});
