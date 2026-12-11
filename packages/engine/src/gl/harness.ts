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
import { EXTRA_EFFECTS } from '../effects/extra';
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

const SCENE_MAIN = `
void main() {
  outColor = scene(vUv);
}
`.trim();

/** Wrap an authored `scene()` into a complete fragment shader: a picture made entirely by code. */
export function buildSceneFragment(sceneGlsl: string): string {
  return `${HARNESS_PREAMBLE}\n\n${sceneGlsl.trim()}\n\n${SCENE_MAIN}\n`;
}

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

/** Most steps one loop may take. */
export const MAX_LOOP_STEPS = 64;
/** Most steps all loops may take when multiplied together, as if every loop were nested. */
export const MAX_LOOP_BUDGET = 4096;

/** Remove line continuations and comments, so nothing can hide a keyword from the checks below. */
function stripComments(src: string): string {
  return src
    .replace(/\\\r?\n/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ');
}

/** Index just past the bracket that closes the one at `open`, or -1. */
function matchBracket(src: string, open: number, left: string, right: string): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === left) depth++;
    else if (src[i] === right && --depth === 0) return i + 1;
  }
  return -1;
}

const CANONICAL_FOR =
  /^\s*int\s+([A-Za-z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=?)\s*(-?\d+)\s*;\s*(?:\1\s*\+\+|\+\+\s*\1)\s*$/;

/**
 * Static guard, run before the shader reaches a compiler.
 *
 * The compiler catches syntax; it does not catch a shader that compiles and
 * then spins for minutes. That can freeze the GPU and take the tab with it, so
 * loops are held to one exact, countable form:
 *
 *     for (int i = 0; i < N; i++) { ... }
 *
 * Anything looser cannot be counted by reading it: a float step, a condition
 * with a second clause, or a body that resets the counter all pass a "has a
 * small literal bound" check and still run forever. Loops inside helper
 * functions multiply with the loops that call them, and this guard does not
 * trace calls, so the budget assumes the worst: every loop nested in every
 * other.
 */
export function guardEffectSource(src: string, entry: 'effect' | 'scene' = 'effect'): GuardResult {
  const errors: string[] = [];
  const code = stripComments(src);

  if (entry === 'scene') {
    if (!/vec4\s+scene\s*\(/.test(code)) errors.push('Must define `vec4 scene(vec2 uv)`.');
  } else if (!/vec4\s+effect\s*\(/.test(code)) {
    errors.push('Must define `vec4 effect(vec2 uv, vec4 src)`.');
  }
  if (/\bwhile\b/.test(code) || /\bdo\b/.test(code)) {
    errors.push('`while` and `do` loops are not allowed: they can hang the GPU. Use `for (int i = 0; i < N; i++) { ... }`.');
  }
  if (/\bvoid\s+main\s*\(/.test(code)) {
    errors.push('Do not define main(): the harness provides it.');
  }
  if (code.includes('#')) {
    errors.push('Preprocessor directives (any line with #) are not allowed.');
  }
  if (/\buniform\b/.test(code)) {
    errors.push('Do not declare uniforms: use the ones the harness provides.');
  }

  let budget = 1;
  const forWord = /\bfor\b/g;
  for (let m = forWord.exec(code); m; m = forWord.exec(code)) {
    const open = code.indexOf('(', m.index);
    const afterHeader = open >= 0 && /^\s*$/.test(code.slice(m.index + 3, open)) ? matchBracket(code, open, '(', ')') : -1;
    if (afterHeader < 0) { errors.push('A `for` loop has no readable header.'); continue; }
    const header = code.slice(open + 1, afterHeader - 1);
    const shown = `for (${header.trim()})`;
    const parts = CANONICAL_FOR.exec(header);
    if (!parts) {
      errors.push(`Loop \`${shown}\` is not in the accepted form. Write it as \`for (int i = 0; i < N; i++) { ... }\` with whole numbers.`);
      continue;
    }
    const [, counter, start, op, bound] = parts;
    const steps = Number(bound) - Number(start) + (op === '<=' ? 1 : 0);
    if (steps > MAX_LOOP_STEPS) {
      errors.push(`Loop \`${shown}\` takes ${steps} steps; the cap is ${MAX_LOOP_STEPS}.`);
    }
    budget *= Math.max(1, steps);

    const bodyOpen = afterHeader + (/^\s*/.exec(code.slice(afterHeader))?.[0].length ?? 0);
    const bodyEnd = code[bodyOpen] === '{' ? matchBracket(code, bodyOpen, '{', '}') : -1;
    if (bodyEnd < 0) {
      errors.push(`Loop \`${shown}\` needs braces around its body.`);
      continue;
    }
    const body = code.slice(bodyOpen, bodyEnd);
    const changesCounter = new RegExp(
      `(?:\\+\\+|--)\\s*${counter}\\b|\\b${counter}\\s*(?:\\+\\+|--|<<=|>>=|[-+*/%&|^]?=(?!=))`,
    );
    if (changesCounter.test(body)) {
      errors.push(`Loop \`${shown}\` changes its counter \`${counter}\` inside the body, so its length cannot be counted.`);
    }
  }
  if (budget > MAX_LOOP_BUDGET) {
    errors.push(`The loops multiply to ${budget} steps; the budget is ${MAX_LOOP_BUDGET}. Loops in helper functions count as nested.`);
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
})).concat(EXTRA_EFFECTS);
