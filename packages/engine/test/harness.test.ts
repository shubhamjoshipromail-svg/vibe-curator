import { expect, it } from 'vitest';
import { EFFECT_CONTRACT } from '../src/gl/contract';
import { BUILTIN_EFFECTS, buildEffectFragment, guardEffectSource } from '../src/gl/harness';
import { validateScene, defaultScene } from '../src/scene';

it('rejects while loops, big loops, uniforms, main and directives', () => {
  expect(guardEffectSource('vec4 effect(vec2 uv, vec4 src){ while(true){} return src; }').ok).toBe(false);
  expect(guardEffectSource('vec4 effect(vec2 uv, vec4 src){ for(int i=0;i<65;i++){} return src; }').ok).toBe(false);
  expect(guardEffectSource('uniform float x; vec4 effect(vec2 uv, vec4 src){ return src; }').ok).toBe(false);
  expect(guardEffectSource('void main(){}').ok).toBe(false);
  expect(guardEffectSource('#version 100\nvec4 effect(vec2 uv, vec4 src){ return src; }').ok).toBe(false);
});
it('accepts a bounded loop of 64', () => {
  expect(guardEffectSource('vec4 effect(vec2 uv, vec4 src){ for(int i=0;i<64;i++){} return src; }').ok).toBe(true);
});
it('builds an ES 3.00 fragment around the effect', () => {
  const f = buildEffectFragment('vec4 effect(vec2 uv, vec4 src){ return src; }');
  expect(f.startsWith('#version 300 es')).toBe(true);
  expect(f).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(f).toContain('void main()');
});
it('ships seven built-in effects that all pass the guard and fit a scene', () => {
  expect(BUILTIN_EFFECTS.length).toBe(7);
  for (const e of BUILTIN_EFFECTS) expect(guardEffectSource(e.glsl).ok).toBe(true);
  const scene = { ...defaultScene({ kind: 'image', ref: 'a.png' }), effects: BUILTIN_EFFECTS };
  expect(validateScene(scene)).toMatchObject({ ok: true });
});
it('states the contract signature and drops the ES 1.00 section', () => {
  expect(EFFECT_CONTRACT).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(EFFECT_CONTRACT).not.toContain('GLSL ES 1.00');
  expect(EFFECT_CONTRACT).toContain('audio() currently returns 0');
});
