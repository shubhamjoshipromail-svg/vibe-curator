/**
 * The effect harness.
 *
 * Generated effects are GLSL fragment shaders, not JavaScript. That is what
 * makes running an agent's code safe: a fragment shader cannot reach the
 * network, the filesystem or the page. The worst a bad one can do is look
 * wrong or run slowly, and the static guard below catches the one case that
 * could hang the GPU.
 *
 * The author writes ONE function. Uniforms, helpers and main() are fixed
 * harness code. Names match the original Vibe Curator harness so effects
 * written for it compile here unchanged.
 */
import type { SceneEffect } from '../scene';
import builtin from '../effects/builtin.json';

export const HARNESS_PREAMBLE = `
#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

// Compatibility with effects written for the original harness.
#define vTextureCoord vUv
#define texture2D texture

uniform sampler2D uTexture;

// Seconds since the scene started. Always increasing.
uniform float uTime;
// Render target size in pixels.
uniform vec2 uResolution;
// Slow 0..1 cycle. Scale motion and intensity by this.
uniform float uEnergy;
// The effect's Intensity slider, 0..1. Multiply your strength by this.
uniform float uIntensity;
// Up to four effect-specific knobs.
uniform float uP0;
uniform float uP1;
uniform float uP2;
uniform float uP3;
// The scene's colour ramp and the audio spectrum, read through palette() and audio().
uniform mat4 uPaletteLo;
uniform mat4 uPaletteHi;
uniform vec4 uAudioLo;
uniform vec4 uAudioHi;

vec3 palette(int i) {
  if (i <= 0) return uPaletteLo[0].rgb;
  if (i == 1) return uPaletteLo[1].rgb;
  if (i == 2) return uPaletteLo[2].rgb;
  if (i == 3) return uPaletteLo[3].rgb;
  if (i == 4) return uPaletteHi[0].rgb;
  if (i == 5) return uPaletteHi[1].rgb;
  if (i == 6) return uPaletteHi[2].rgb;
  return uPaletteHi[3].rgb;
}
float audio(int i) {
  if (i <= 0) return uAudioLo.x;
  if (i == 1) return uAudioLo.y;
  if (i == 2) return uAudioLo.z;
  if (i == 3) return uAudioLo.w;
  if (i == 4) return uAudioHi.x;
  if (i == 5) return uAudioHi.y;
  if (i == 6) return uAudioHi.z;
  return uAudioHi.w;
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  return fract(p * (p + p));
}
float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise21(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
`.trim();

const HARNESS_MAIN = `
void main() {
  vec4 src = texture(uTexture, vUv);
  outColor = effect(vUv, src);
}
`.trim();

/** Lines before the author's code, so a compiler log can be re-based onto it. */
export const HARNESS_LINE_OFFSET = HARNESS_PREAMBLE.split('\n').length + 1;

/** Wrap an authored `effect()` into a complete fragment shader. */
export function buildEffectFragment(effectGlsl: string): string {
  return `${HARNESS_PREAMBLE}\n\n${effectGlsl.trim()}\n\n${HARNESS_MAIN}\n`;
}

export interface GuardResult {
  ok: boolean;
  errors: string[];
}

/**
 * Static guard, run before the shader reaches a compiler.
 *
 * The compiler catches syntax; it does not catch a shader that compiles and
 * then spins forever. An unbounded loop in a fragment shader hangs the GPU and
 * can take the tab with it, so loop bounds are checked here.
 */
export function guardEffectSource(src: string): GuardResult {
  const errors: string[] = [];

  if (!/vec4\s+effect\s*\(/.test(src)) {
    errors.push('Must define `vec4 effect(vec2 uv, vec4 src)`.');
  }
  if (/\bwhile\s*\(/.test(src) || /\bdo\s*\{/.test(src)) {
    errors.push('`while` and `do` loops are not allowed: they can hang the GPU. Use a `for` loop with a literal bound.');
  }
  if (/\bvoid\s+main\s*\(/.test(src)) {
    errors.push('Do not define main(): the harness provides it.');
  }
  if (/#\s*(version|include|extension)/.test(src)) {
    errors.push('Preprocessor directives are not allowed.');
  }
  if (/\buniform\b/.test(src)) {
    errors.push('Do not declare uniforms: use the ones the harness provides.');
  }

  // Every `for` must have a literal upper bound, and a small one. A loop bound
  // by a uniform is unbounded as far as the compiler is concerned.
  const MAX_ITERATIONS = 64;
  const forHeaders = src.match(/for\s*\([^)]*\)/g) ?? [];
  for (const header of forHeaders) {
    const bound = header.match(/[<>]=?\s*(\d+)/);
    if (!bound) {
      errors.push(`Loop \`${header}\` has no literal bound. Compare against a number, e.g. \`i < 16\`.`);
    } else if (Number(bound[1]) > MAX_ITERATIONS) {
      errors.push(`Loop \`${header}\` exceeds the ${MAX_ITERATIONS} iteration cap.`);
    }
  }

  return { ok: errors.length === 0, errors };
}

/** The seven effects shipped with the original app, off by default. */
export const BUILTIN_EFFECTS: SceneEffect[] = builtin.effects.map((e) => ({
  name: e.name,
  glsl: e.glsl,
  params: e.params.map((p) => ({ label: p.label, min: p.min, max: p.max, value: p.value })),
  intensity: 1,
  enabled: false,
}));
