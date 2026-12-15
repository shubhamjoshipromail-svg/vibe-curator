import { describe, expect, it } from 'vitest';
import { EFFECT_CONTRACT, SCENE_CHECKLIST, SCENE_CONTRACT } from '../src/gl/contract';
import { BUILTIN_EFFECTS, buildEffectFragment, buildSceneFragment, guardEffectSource } from '../src/gl/harness';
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
it('ships ten built-in effects that all pass the guard and fit a scene', () => {
  expect(BUILTIN_EFFECTS.length).toBe(10);
  for (const e of BUILTIN_EFFECTS) expect(guardEffectSource(e.glsl).ok).toBe(true);
  const scene = { ...defaultScene({ kind: 'image', ref: 'a.png' }), effects: BUILTIN_EFFECTS };
  expect(validateScene(scene)).toMatchObject({ ok: true });
});
it('states the contract signature and drops the ES 1.00 section', () => {
  expect(EFFECT_CONTRACT).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(EFFECT_CONTRACT).not.toContain('GLSL ES 1.00');
  expect(EFFECT_CONTRACT).toContain('audio() is live once');
});

const wrap = (body: string) => `vec4 effect(vec2 uv, vec4 src){ ${body} return src; }`;

it('refuses every known way around the loop cap', () => {
  const bypasses = [
    'for(float t=0.0;t<1.0;t+=0.0000001){}',
    'for(int i=0;i<64;i--){}',
    'for(int i=0;i<64;){}',
    'for(int i=0;i<64;i++){ i=0; }',
    'for(int i=0;i<64;i++){ i -= 1; }',
    'for(int i=0;i<64;i++) i--;',
    'for(int i=0;i<64e9;i++){}',
    'for(int i=0;i<1<<30;i++){}',
    'for(int i=0;i<64*100000;i++){}',
    'for(int i=0;i<n||i>=0;i++){}',
    'for(int i=-1000;i<64;i++){}',
    'while/**/(true){}',
    'for/**/(;;){}',
    'int i=0; do i++; while/**/(true);',
    'whi\\\nle(true){}',
  ];
  for (const b of bypasses) expect(guardEffectSource(wrap(b)).ok, b).toBe(false);
});
it('refuses every preprocessor directive, not only version and include', () => {
  expect(guardEffectSource('#define LOOP while\n' + wrap('LOOP (true){}')).ok).toBe(false);
  expect(guardEffectSource(wrap('') + '\n  # pragma optimize(off)').ok).toBe(false);
});
it('caps the combined loop budget, since loops in helpers multiply too', () => {
  const four = 'for(int a=0;a<64;a++){for(int b=0;b<64;b++){for(int c=0;c<64;c++){for(int d=0;d<64;d++){}}}}';
  expect(guardEffectSource(wrap(four)).ok).toBe(false);
  expect(guardEffectSource(wrap('for(int a=0;a<64;a++){for(int b=0;b<64;b++){}}')).ok).toBe(true);
  expect(guardEffectSource(wrap('for(int a=0;a<64;a++){for(int b=0;b<64;b++){}} for(int c=0;c<2;c++){}')).ok).toBe(false);
});
it('needs braces on loop bodies, so a change to the counter cannot hide', () => {
  expect(guardEffectSource(wrap('for(int i=0;i<64;i++) if(true){ float x=1.; i=0; }')).ok).toBe(false);
});
it('accepts ordinary loops, including negative starts, <= and comments that mention while', () => {
  expect(guardEffectSource(wrap('for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; ++i) {} }')).ok).toBe(true);
  expect(guardEffectSource(wrap('// do { } while (x) would be nice\n/* while (true) */')).ok).toBe(true);
  expect(guardEffectSource(wrap('for(int i=0;i<8;i++){ float k = float(i) * 2.0; if (i == 3) { k += 1.0; } }')).ok).toBe(true);
});
it('tells an agent the exact loop form the guard accepts', () => {
  expect(EFFECT_CONTRACT).toContain('for (int i = 0; i < N; i++)');
});

describe('generated scene code', () => {
  it('is wrapped with the same helpers as an effect, and its own entry point', () => {
    const fragment = buildSceneFragment('vec4 scene(vec2 uv) { return vec4(palette(3), 1.0); }');
    expect(fragment).toContain('uniform float uTime;');
    expect(fragment).toContain('outColor = scene(vUv);');
    expect(fragment).not.toContain('effect(vUv');
  });

  it('is held to the same loop rules, and must define scene()', () => {
    expect(guardEffectSource('vec4 scene(vec2 uv) { return vec4(1.0); }', 'scene').ok).toBe(true);
    const wrong = guardEffectSource('vec4 effect(vec2 uv, vec4 src) { return src; }', 'scene');
    expect(wrong.errors.join(' ')).toMatch(/Must define `vec4 scene\(vec2 uv\)`/);
    const loop = guardEffectSource('vec4 scene(vec2 uv) { float a = 0.0; while (a < 1.0) { a += 0.1; } return vec4(a); }', 'scene');
    expect(loop.ok).toBe(false);
  });

  it('has a contract that tells an agent how to write one', () => {
    expect(SCENE_CONTRACT).toMatch(/vec4 scene\(vec2 uv\)/);
    expect(SCENE_CONTRACT).toMatch(/uResolution/);
    expect(SCENE_CONTRACT).toMatch(/for \(int i = 0; i < N; i\+\+\)/);
  });
});

describe('the scene contract', () => {
  it('warns that the palette is picked from the picture, and shows a worked example that passes the guard', () => {
    expect(SCENE_CONTRACT).toMatch(/Return real colours/);
    const example = SCENE_CONTRACT.slice(SCENE_CONTRACT.indexOf('float fbm('), SCENE_CONTRACT.indexOf('// end of example'));
    expect(example).toMatch(/vec4 scene\(vec2 uv\)/);
    expect(guardEffectSource(example, 'scene')).toEqual({ ok: true, errors: [] });
  });
});

describe('what the scene contract teaches', () => {
  it('uses the upward axis every shader author expects', () => {
    expect(SCENE_CONTRACT).toMatch(/vec2 p = vec2\(\(uv\.x - 0\.5\) \* uResolution\.x \/ uResolution\.y, 0\.5 - uv\.y\);/);
    expect(SCENE_CONTRACT).toMatch(/p\.y is UP/);
  });
  it('asks for numbers to be named, so a person can adjust a scene without a rewrite', () => {
    expect(SCENE_CONTRACT).toMatch(/Name your numbers/);
    expect(SCENE_CONTRACT).toMatch(/const float [A-Z_]+ = [\d.]+; \/\/ /);
  });
  it('carries the physical checks, which are also exported for a reviewer', () => {
    for (const rule of [/falls? DOWN/i, /mirror/i, /in front of the water/i, /one light/i, /The subject stays/]) {
      expect(SCENE_CHECKLIST).toMatch(rule);
      expect(SCENE_CONTRACT).toContain(SCENE_CHECKLIST);
    }
  });
});
