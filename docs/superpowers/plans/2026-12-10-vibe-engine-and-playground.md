# Vibe Engine and Playground Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A browser library that renders an image or video through motion, shader effects and a real dither stage, plus a static page where a person drops a file, picks a look and saves a PNG.

**Architecture:** `packages/engine` is a dependency-free TypeScript library: pure modules for the scene document, colour, palettes and reference dithering, and a raw WebGL2 renderer that runs the same maths on the GPU. `packages/playground` is a static Vite page that imports the engine source directly. Nothing at the repository root changes.

**Tech Stack:** TypeScript 5.7, Vite 6, Vitest (node environment) for pure modules, WebGL2 with `#version 300 es`, an in-page self-test for GPU checks. Node 22.

**Spec:** `docs/superpowers/specs/2026-12-10-vibe-engine-design.md`

One refinement to the spec's scene sketch: the palette carries only the fields its kind needs, and `cell` and `angle` are always present on `dither`.

This is plan 1 of 4. Later plans: the agent plugin; video, GIF and single-file HTML export; relaunch packaging.

## Global Constraints

- New code lives only under `packages/engine` and `packages/playground`. Do not edit the root `package.json`, root `tsconfig.json`, `src/`, `server/` or any root build file.
- `main` auto-deploys to Railway. Work stays on branch `v2/engine-design` (or a branch cut from it). Never push to `main`.
- The engine has zero runtime dependencies and makes no network call of any kind.
- No API key, account or sign-up anywhere.
- No Pixi in the engine. Shaders compile as GLSL ES 3.00.
- The effect contract function signature is exactly `vec4 effect(vec2 uv, vec4 src)`. Loop guard cap is 64 iterations.
- Each package has its own `package.json`. Engine name: `@vibe-curator/engine`. Playground name: `@vibe-curator/playground`. Both `"private": true`, `"type": "module"`, `"license": "MIT"`.
- Error messages are plain words and name the field or cause.
- After the final task, `npm run build` at the repository root must still pass unchanged.

## Review Focus

1. **Very large image dropped (for example 8000×6000).** Expect it to load and render; the renderer downsizes the source so its longest side is at most 4096 before upload. Sizing tested in Task 6.
2. **Browser without WebGL2.** Expect a readable message on the page, not a blank canvas. Message text tested in Task 6; the page shows it in Tasks 7 and 8.
3. **Scene values out of range or wrong type** (grid 4000, palette of one colour, hex `#12`). Expect every problem listed, each naming its field, and no render attempted. Test in Task 1.
4. **Video source whose first frame is not ready, or a dropped file that is not an image or video.** Expect no crash: the renderer skips frames until the video has dimensions; the page says the file type is not supported. File sorting tested in Task 8; video playback checked in Task 8's browser pass.
5. **PNG with transparency.** Expect transparent areas composited on black before dithering, so alpha never produces random palette colours. Tests in Tasks 4 and 7.

---

## File Structure

```
packages/engine/
  package.json  tsconfig.json  vitest.config.ts
  scripts/gen-blue-noise.mjs        writes src/dither/blue-noise-64.ts
  src/index.ts                      public exports
  src/scene.ts                      Scene types, validateScene, defaultScene
  src/color.ts                      hex, sRGB, OKLab, nearest palette colour
  src/palette.ts                    presets, median-cut extraction, resolvePalette
  src/dither/threshold.ts           Bayer, halftone, blue-noise thresholds, spread
  src/dither/blue-noise-64.ts       generated 64×64 table (committed)
  src/dither/cpu.ts                 reference threshold and error-diffusion dither
  src/gl/contract.ts                EFFECT_CONTRACT text for agents
  src/gl/harness.ts                 effect preamble, buildEffectFragment, guardEffectSource
  src/gl/shaders.ts                 vertex, source, dither and blit shader sources
  src/gl/program.ts                 compile and link helpers
  src/renderer.ts                   createRenderer
  src/effects/builtin.json          copy of root src/effects/builtin.json
  src/selftest.ts                   runSelfTest
  test/*.test.ts
packages/playground/
  package.json  tsconfig.json  vite.config.ts  index.html
  public/sample.png                 copy of public/benchmarks/fish-benchmark.png
  src/main.ts  src/source.ts  src/ui.ts  src/looks.ts  src/prompt.ts  src/style.css
  test/*.test.ts
```

Shared types used across tasks (defined in Task 1 and Task 2):

```ts
export type RGB = [number, number, number];            // 0..255 integers
export interface Raster { width: number; height: number; data: Uint8ClampedArray } // RGBA
```

---

### Task 1: Engine package and the scene document

**Files:**
- Create: `packages/engine/package.json`, `tsconfig.json`, `vitest.config.ts`, `src/index.ts`, `src/scene.ts`
- Test: `packages/engine/test/scene.test.ts`

**Interfaces:**
- Produces:

```ts
export type DitherMode = 'none' | 'bayer2' | 'bayer4' | 'bayer8' | 'blue-noise'
  | 'halftone' | 'floyd-steinberg' | 'atkinson';
export interface EffectParam { label: string; min: number; max: number; value: number }
export interface SceneEffect { name: string; glsl: string; params: EffectParam[]; intensity: number; enabled: boolean }
export type ScenePalette =
  | { kind: 'preset'; name: string }
  | { kind: 'custom'; colors: string[] }
  | { kind: 'auto'; count: number };
export interface Scene {
  version: 1;
  source: { kind: 'image' | 'video'; ref: string };
  motion: { kind: 'none' | 'drift' | 'flow'; amount: number; speed: number };
  effects: SceneEffect[];
  dither: { mode: DitherMode; grid: number; strength: number; animate: number; cell: number; angle: number };
  palette: ScenePalette;
}
export type ValidateResult = { ok: true; scene: Scene } | { ok: false; errors: string[] };
export function validateScene(input: unknown): ValidateResult;
export function defaultScene(source: Scene['source']): Scene;
```

Ranges, all inclusive, violations are errors (never silently clamped):
`motion.amount` 0–0.2; `motion.speed` 0–4; `effects` at most 8; `params` at most 4 with `min <= value <= max`; `intensity` 0–1; `dither.grid` whole number 16–1024; `strength` 0–1; `animate` 0–1; `cell` 2–32; `angle` 0–180; custom `colors` 2–16 entries, each `#rrggbb`; auto `count` whole number 2–16; preset `name` must be a key of `PRESET_PALETTES` (Task 2; until then validate against the literal list in Task 2).

`defaultScene` returns: motion none (amount 0.03, speed 0.75), no effects, dither `bayer4`, grid 320, strength 1, animate 0, cell 6, angle 45, palette preset `mono`.

Package scripts: `"test": "vitest run"`, `"typecheck": "tsc --noEmit"`, `"gen:blue-noise": "node scripts/gen-blue-noise.mjs"`. Dev dependencies: `typescript ^5.7.2`, `vitest` (current major). `tsconfig.json` mirrors the root compiler options with `"include": ["src", "test"]` and `"resolveJsonModule": true`, without the `vite/client` types.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run to verify failure.** `npm --prefix packages/engine install && npm --prefix packages/engine test`. Expected: FAIL, module `../src/scene` not found.
- [ ] **Step 3: Implement `src/scene.ts`** with the types and functions above; export everything from `src/index.ts`.
- [ ] **Step 4: Run tests and `npm --prefix packages/engine run typecheck`.** Expected: PASS, no type errors.
- [ ] **Step 5: Commit.** `git add packages/engine && git commit -m "Add the engine package and the scene document"`

---

### Task 2: Colour and palettes

**Files:**
- Create: `packages/engine/src/color.ts`, `packages/engine/src/palette.ts`
- Test: `packages/engine/test/color.test.ts`, `packages/engine/test/palette.test.ts`

**Interfaces:**
- Consumes: `Scene`, `ScenePalette` from Task 1.
- Produces:

```ts
// color.ts
export type RGB = [number, number, number];
export type Lab = [number, number, number];
export function hexToRgb(hex: string): RGB;                 // '#rrggbb' only
export function rgbToHex(rgb: RGB): string;
export function srgbToOklab(r: number, g: number, b: number): Lab;  // inputs 0..1
export function nearestIndex(lab: Lab, paletteLab: Lab[]): number;  // squared Euclidean, first wins ties
// palette.ts
export interface Raster { width: number; height: number; data: Uint8ClampedArray }
export const PRESET_PALETTES: Record<string, string[]>;
export function extractPalette(src: Raster, count: number): RGB[];  // median cut
export function resolvePalette(p: ScenePalette, source?: Raster): RGB[];
export function rampOf8(palette: RGB[]): RGB[];  // sorted by OKLab L, resampled to exactly 8
```

Preset list (exact):

| Name | Colours |
|---|---|
| `mono` | `#000000 #ffffff` |
| `ink-paper` | `#1b1a17 #f2ead8` |
| `greys4` | `#000000 #555555 #aaaaaa #ffffff` |
| `moss4` | `#0f2a1d #2f5d3a #7fa650 #d7e8a0` |
| `ember4` | `#1a0f1f #7a1f3d #e2622b #ffd9a0` |
| `dusk8` | `#0d0b1e #2a1f4e #5a2d82 #b0408c #f26a5b #f9b26a #fde9b8 #ffffff` |

`extractPalette`: sample at most 16 384 pixels on an even stride, skip pixels with alpha 0, median cut on the widest channel, each box's colour is its mean. If fewer than 2 distinct colours result, add whichever of black or white is farther in OKLab. `resolvePalette` with `auto` and no `source` returns the `mono` preset. Update `validateScene` to check preset names against `PRESET_PALETTES`.

- [ ] **Step 1: Write the failing tests**

```ts
// color.test.ts
it('converts white and red to OKLab', () => {
  const w = srgbToOklab(1, 1, 1);
  expect(w[0]).toBeCloseTo(1, 3); expect(w[1]).toBeCloseTo(0, 3); expect(w[2]).toBeCloseTo(0, 3);
  const r = srgbToOklab(1, 0, 0);
  expect(r[0]).toBeCloseTo(0.628, 2); expect(r[1]).toBeCloseTo(0.225, 2); expect(r[2]).toBeCloseTo(0.126, 2);
});
it('round-trips hex', () => { expect(rgbToHex(hexToRgb('#7fa650'))).toBe('#7fa650'); });
it('picks the nearer of black and white', () => {
  const pal = [srgbToOklab(0, 0, 0), srgbToOklab(1, 1, 1)];
  expect(nearestIndex(srgbToOklab(0.2, 0.2, 0.2), pal)).toBe(0);
  expect(nearestIndex(srgbToOklab(0.8, 0.8, 0.8), pal)).toBe(1);
});

// palette.test.ts
const solid = (w: number, h: number, px: (x: number) => number[]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set(px(i % w), i * 4);
  return { width: w, height: h, data };
};
it('extracts red and blue from a half-and-half image', () => {
  const img = solid(8, 8, (x) => (x < 4 ? [255, 0, 0, 255] : [0, 0, 255, 255]));
  expect(extractPalette(img, 2).map(rgbToHex).sort()).toEqual(['#0000ff', '#ff0000']);
});
it('pads a single-colour image to two colours', () => {
  expect(extractPalette(solid(4, 4, () => [10, 10, 10, 255]), 4).length).toBe(2);
});
it('ignores fully transparent pixels', () => {
  const img = solid(8, 8, (x) => (x < 4 ? [255, 0, 0, 255] : [0, 255, 0, 0]));
  expect(extractPalette(img, 2).map(rgbToHex)).toContain('#ff0000');
  expect(extractPalette(img, 2).map(rgbToHex)).not.toContain('#00ff00');
});
it('resolves presets and makes an 8-step ramp, dark to light', () => {
  expect(resolvePalette({ kind: 'preset', name: 'mono' })).toEqual([[0, 0, 0], [255, 255, 255]]);
  const ramp = rampOf8(resolvePalette({ kind: 'preset', name: 'dusk8' }));
  expect(ramp.length).toBe(8); expect(ramp[0]).toEqual([13, 11, 30]); expect(ramp[7]).toEqual([255, 255, 255]);
});
```

- [ ] **Step 2: Run to verify failure.** `npm --prefix packages/engine test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement both modules.** OKLab uses the standard Björn Ottosson matrices on linearised sRGB.
- [ ] **Step 4: Run tests and typecheck.** Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -am "Add OKLab colour matching and palettes"` (after `git add`).

---

### Task 3: Threshold patterns and the blue-noise table

**Files:**
- Create: `packages/engine/scripts/gen-blue-noise.mjs`, `packages/engine/src/dither/blue-noise-64.ts` (generated), `packages/engine/src/dither/threshold.ts`
- Test: `packages/engine/test/threshold.test.ts`

**Interfaces:**
- Consumes: `Scene` from Task 1.
- Produces:

```ts
export const BLUE_NOISE_64: Uint8Array;                       // 4096 values, row-major
export function bayerMatrix(n: 2 | 4 | 8): Float32Array;       // row-major, values (m + 0.5) / (n*n)
export function spreadFor(paletteSize: number, strength: number): number;
export function frameOffset(time: number, animate: number): number;   // floor(time * 24 * animate)
export function makeThreshold(d: Scene['dither'], time: number): (x: number, y: number) => number;
```

Definitions the GPU shader in Task 6 must match exactly:

- Bayer 2 matrix rows: `[0, 2], [3, 1]`. Larger sizes by the standard recursion `M(2n) = [[4M, 4M+2], [4M+3, 4M+1]]`.
- Bayer and blue noise sample at `((x + 7f) mod size, (y + 13f) mod size)` where `f = frameOffset(time, animate)`.
- Blue noise threshold: `(BLUE_NOISE_64[i] + 0.5) / 256`.
- Halftone: rotate `(x + 0.37 * f * cell, y)` by `angle` degrees, `p = fract(rotated / cell) - 0.5`, threshold `min(1, length(p) * 1.41421356)`.
- `spreadFor(n, s) = s * min(1, 1.26 / cbrt(n))`.
- For modes `none`, `floyd-steinberg` and `atkinson`, `makeThreshold` returns a function that always gives 0.5.

`gen-blue-noise.mjs`: void-and-cluster on a 64×64 torus (Gaussian sigma 1.5), seeded with a fixed seed so the output is reproducible, rank scaled to 0–255 with each value used exactly 16 times. Writes the table as a TypeScript module with a header comment saying it is generated and how.

- [ ] **Step 1: Write the failing tests**

```ts
it('gives the 2x2 Bayer thresholds', () => {
  expect(Array.from(bayerMatrix(2))).toEqual([0.125, 0.625, 0.875, 0.375]);
});
it('uses every Bayer 8 rank once', () => {
  const m = Array.from(bayerMatrix(8)).map((v) => Math.round(v * 64 - 0.5)).sort((a, b) => a - b);
  expect(m).toEqual(Array.from({ length: 64 }, (_, i) => i));
});
it('gives full spread to a two-colour palette and less to sixteen', () => {
  expect(spreadFor(2, 1)).toBeCloseTo(1, 5);
  expect(spreadFor(16, 1)).toBeCloseTo(0.5, 2);
  expect(spreadFor(2, 0)).toBe(0);
});
it('holds the pattern still when animate is 0 and moves it otherwise', () => {
  expect(frameOffset(10, 0)).toBe(0);
  expect(frameOffset(1, 0.5)).toBe(12);
});
it('has a flat histogram in the blue-noise table', () => {
  const counts = new Array(256).fill(0);
  BLUE_NOISE_64.forEach((v) => counts[v]++);
  expect(BLUE_NOISE_64.length).toBe(4096);
  expect(counts.every((c) => c === 16)).toBe(true);
});
it('is blue: 8x8 block means vary far less than in a shuffled copy', () => {
  const blockVariance = (a: ArrayLike<number>) => { /* mean of each 8x8 block, then variance of the 64 means */ };
  const shuffled = /* BLUE_NOISE_64 shuffled with a fixed-seed LCG */;
  expect(blockVariance(BLUE_NOISE_64)).toBeLessThan(blockVariance(shuffled) / 4);
});
it('halftone threshold is lowest at a cell centre', () => {
  const t = makeThreshold({ mode: 'halftone', grid: 320, strength: 1, animate: 0, cell: 8, angle: 0 }, 0);
  expect(t(4, 4)).toBeLessThan(t(0, 0));
});
```

Write the two helper bodies in the block-variance test in full when implementing; they are plain arithmetic.

- [ ] **Step 2: Run to verify failure.** Expected: FAIL, module not found.
- [ ] **Step 3: Write the generator, run `npm --prefix packages/engine run gen:blue-noise`, then implement `threshold.ts`.**
- [ ] **Step 4: Run tests and typecheck.** Expected: PASS. Run the generator a second time and confirm `git diff --stat` shows no change to `blue-noise-64.ts`.
- [ ] **Step 5: Commit.** Message: `Add Bayer, halftone and generated blue-noise thresholds`.

---

### Task 4: Reference dithering on the CPU

**Files:**
- Create: `packages/engine/src/dither/cpu.ts`
- Test: `packages/engine/test/cpu-dither.test.ts`

**Interfaces:**
- Consumes: `RGB`, `Raster`, `srgbToOklab`, `nearestIndex` (Task 2); `spreadFor`, `makeThreshold` (Task 3).
- Produces:

```ts
export function ditherThreshold(src: Raster, palette: RGB[], threshold: (x: number, y: number) => number, strength: number): Raster;
export function ditherDiffusion(src: Raster, palette: RGB[], kernel: 'floyd-steinberg' | 'atkinson', strength: number): Raster;
```

Rules, shared with the GPU path:

- Each pixel is first composited on black using its alpha. Output alpha is always 255.
- Threshold dither: per channel `c' = clamp(c + (t - 0.5) * spreadFor(palette.length, strength), 0, 1)` in sRGB 0–1, then the nearest palette colour in OKLab.
- Error diffusion: scan left to right, top to bottom, no serpentine. Error is `(wanted - chosen)` per channel in sRGB 0–1, multiplied by `strength`. Floyd-Steinberg weights: right 7/16, below-left 3/16, below 5/16, below-right 1/16. Atkinson: 1/8 each to right, right+2, below-left, below, below-right, below+2.

- [ ] **Step 1: Write the failing tests**

```ts
const MONO: RGB[] = [[0, 0, 0], [255, 255, 255]];
const grey = (w: number, h: number, v: number, a = 255) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([v, v, v, a], i * 4);
  return { width: w, height: h, data };
};
const lum = (r: Raster) => Array.from({ length: r.width * r.height }, (_, i) => r.data[i * 4]);

it('dithers 2x2 grey 120 with Bayer 2 into black, white, white, black', () => {
  const t = makeThreshold({ mode: 'bayer2', grid: 16, strength: 1, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(2, 2, 120), MONO, t, 1))).toEqual([0, 255, 255, 0]);
});
it('with strength 0 picks the nearest colour everywhere', () => {
  const t = makeThreshold({ mode: 'bayer8', grid: 16, strength: 0, animate: 0, cell: 6, angle: 45 }, 0);
  expect(lum(ditherThreshold(grey(4, 4, 200), MONO, t, 0))).toEqual(new Array(16).fill(255));
});
it('Floyd-Steinberg pushes the error right: grey 120, 2x1, becomes white then black', () => {
  expect(lum(ditherDiffusion(grey(2, 1, 120), MONO, 'floyd-steinberg', 1))).toEqual([255, 0]);
});
it('leaves flat black and flat white untouched for both kernels', () => {
  for (const k of ['floyd-steinberg', 'atkinson'] as const) {
    expect(lum(ditherDiffusion(grey(5, 5, 0), MONO, k, 1))).toEqual(new Array(25).fill(0));
    expect(lum(ditherDiffusion(grey(5, 5, 255), MONO, k, 1))).toEqual(new Array(25).fill(255));
  }
});
it('treats transparent pixels as black and writes opaque output', () => {
  const out = ditherDiffusion(grey(3, 3, 255, 0), MONO, 'atkinson', 1);
  expect(lum(out)).toEqual(new Array(9).fill(0));
  expect(out.data[3]).toBe(255);
});
it('only ever outputs palette colours', () => {
  const pal = resolvePalette({ kind: 'preset', name: 'dusk8' });
  const img = /* 16x16 raster with r = x*16, g = y*16, b = 128 */;
  const hexes = new Set(pal.map(rgbToHex));
  const out = ditherDiffusion(img, pal, 'floyd-steinberg', 1);
  for (let i = 0; i < 256; i++) expect(hexes.has(rgbToHex([out.data[i*4], out.data[i*4+1], out.data[i*4+2]]))).toBe(true);
});
```

- [ ] **Step 2: Run to verify failure.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement `cpu.ts`.** Precompute the palette in OKLab once per call.
- [ ] **Step 4: Run tests and typecheck.** Expected: PASS.
- [ ] **Step 5: Commit.** Message: `Add reference threshold and error-diffusion dithering`.

---

### Task 5: Effect contract, harness and loop guard

**Files:**
- Create: `packages/engine/src/gl/contract.ts`, `packages/engine/src/gl/harness.ts`, `packages/engine/src/effects/builtin.json` (copied byte-for-byte from `src/effects/builtin.json`)
- Test: `packages/engine/test/harness.test.ts`

**Interfaces:**
- Produces:

```ts
export const EFFECT_CONTRACT: string;
export const HARNESS_PREAMBLE: string;
export function buildEffectFragment(effectGlsl: string): string;   // full '#version 300 es' fragment source
export interface GuardResult { ok: boolean; errors: string[] }
export function guardEffectSource(src: string): GuardResult;
export const BUILTIN_EFFECTS: SceneEffect[];   // from builtin.json, enabled: false, intensity: 1
```

Port, do not redesign:

- `guardEffectSource` is copied from `src/effects/harness.ts` with the same rules: no `while`, no `do`, every `for` bound a literal of at most 64, no `uniform`, no `main`, no `#` directives.
- `HARNESS_PREAMBLE` keeps the same uniform and helper names (`uTexture`, `uTime`, `uResolution`, `uEnergy`, `uIntensity`, `uP0`–`uP3`, `uPaletteLo`, `uPaletteHi`, `uAudioLo`, `uAudioHi`, `palette()`, `audio()`, `hash11`, `hash21`, `noise21`) so the seven built-in effects compile unmodified. The fragment begins `#version 300 es`, `precision highp float;`, uses `in vec2 vUv;` and `out vec4 outColor;`, and adds `#define vTextureCoord vUv` and `#define texture2D texture` for old effect code. `main` calls `effect(vUv, texture(uTexture, vUv))` and mixes with the source by `uIntensity` only if the existing harness does; follow the existing `buildFragmentSource`.
- `EFFECT_CONTRACT` is the text of `SYSTEM_PROMPT` in `server/shader-prompt.mjs` with the "LANGUAGE LEVEL" block removed and one added line: `audio() currently returns 0; do not depend on it for visible motion.`

- [ ] **Step 1: Write the failing tests**

```ts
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
it('ships seven built-in effects that all pass the guard', () => {
  expect(BUILTIN_EFFECTS.length).toBe(7);
  for (const e of BUILTIN_EFFECTS) expect(guardEffectSource(e.glsl).ok).toBe(true);
});
it('states the contract signature and drops the ES 1.00 section', () => {
  expect(EFFECT_CONTRACT).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(EFFECT_CONTRACT).not.toContain('GLSL ES 1.00');
});
```

- [ ] **Step 2: Run to verify failure.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement the three files.**
- [ ] **Step 4: Run tests and typecheck.** Expected: PASS.
- [ ] **Step 5: Commit.** Message: `Port the effect contract and loop guard to ES 3.00`.

---

### Task 6: The WebGL2 renderer

**Files:**
- Create: `packages/engine/src/gl/program.ts`, `packages/engine/src/gl/shaders.ts`, `packages/engine/src/renderer.ts`
- Test: `packages/engine/test/renderer-helpers.test.ts` (pure helpers only; GPU output is checked in Task 7)

**Interfaces:**
- Consumes: everything from Tasks 1–5.
- Produces:

```ts
export class EngineError extends Error { code: 'webgl2-unavailable' | 'context-lost'; constructor(code: EngineError['code']) }
export type SourceElement = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;
export interface Renderer {
  setSource(el: SourceElement): void;
  setScene(scene: Scene): { ok: true } | { ok: false; errors: string[] };
  checkEffect(glsl: string): { ok: boolean; log: string };
  render(timeSeconds: number): void;
  readGrid(): Raster;                       // the dithered image at grid resolution
  toPNG(scale?: number): Promise<Blob>;
  resize(width: number, height: number): void;
  dispose(): void;
}
export function createRenderer(canvas: HTMLCanvasElement): Renderer;
// pure helpers, exported for tests
export function gridSize(gridWidth: number, canvasW: number, canvasH: number): { width: number; height: number };
export function fitSource(w: number, h: number, maxSide: number): { width: number; height: number };
export function defaultPngScale(gridWidth: number): number;   // smallest integer with gridWidth * scale >= 1600
export function energyAt(time: number): number;               // 0.5 + 0.25 * sin(time * 0.0524)
```

Behaviour:

- `createRenderer` throws `EngineError('webgl2-unavailable')` with message `This browser does not support WebGL2, which Vibe Curator needs to render.` when the context is null.
- `setSource` uploads images once; videos re-upload each `render`. A source whose longest side exceeds 4096 (or the device's `MAX_TEXTURE_SIZE` if smaller) is drawn to an offscreen canvas at `fitSource` size first. A video with `videoWidth === 0` is skipped for that frame; `render` leaves the last frame up.
- `setScene` runs `validateScene`, then `guardEffectSource` and a real compile on each enabled effect. Failures come back as `effects[i]: <log>` and the previous scene stays active. The `auto` palette is extracted from the current source at 128 pixels wide.
- Pass order per frame: (1) source pass at canvas size: cover-fit, composite on black, motion applied; (2) one pass per enabled effect, ping-ponging two canvas-size targets; (3) dither pass into a `gridSize` target, sampling the previous result with linear filtering; (4) blit to the canvas with nearest filtering.
- Motion maths. Drift: scale `1 + amount * 1.6`, offset `x = sin(t * speed) * amount`, `y = cos(t * speed * 0.73) * amount * 0.55`. Flow: same scale, `uv.x += sin(uv.y * 18.85 + t * speed) * amount * 0.5`, applied per pixel in the shader.
- Effect uniforms: `uTime`, `uResolution`, `uEnergy = energyAt(t)`, `uIntensity = effect.intensity`, `uP0..3` from `params[i].value` (0 when absent), palette matrices from `rampOf8(resolvedPalette)`, audio vectors all zero.
- GPU dither shader implements the threshold definitions from Task 3 and the quantise rule from Task 4, with the palette passed as `uniform vec3 uPal[16]` (sRGB) plus `uniform vec3 uPalLab[16]` and `uniform int uPalCount`. Bayer matrices and the blue-noise table are uploaded as `R8` textures with nearest filtering and repeat wrap. Pixel coordinates are integer grid coordinates with y measured from the top, to match the CPU reference.
- Modes `floyd-steinberg` and `atkinson`: the dither pass does a plain copy at grid size, then `readPixels`, `ditherDiffusion` on the CPU, upload, blit.
- Mode `none` applies no pattern: each pixel becomes its nearest palette colour.
- `readGrid` returns rows top to bottom.
- `toPNG` draws `readGrid()` to a 2D canvas, scales by an integer with smoothing off, and returns `canvas.toBlob` as PNG.
- `gridSize`: width `min(gridWidth, canvasW)`, height `max(1, round(width * canvasH / canvasW))`.
- On `webglcontextlost` the renderer stops drawing; on restore it rebuilds programs and textures from the current scene and source.

- [ ] **Step 1: Write the failing tests**

```ts
it('keeps the grid inside the canvas and follows its aspect', () => {
  expect(gridSize(320, 1280, 720)).toEqual({ width: 320, height: 180 });
  expect(gridSize(1024, 400, 400)).toEqual({ width: 400, height: 400 });
  expect(gridSize(16, 4000, 10)).toEqual({ width: 16, height: 1 });
});
it('downsizes an 8000x6000 source to fit 4096', () => {
  expect(fitSource(8000, 6000, 4096)).toEqual({ width: 4096, height: 3072 });
  expect(fitSource(800, 600, 4096)).toEqual({ width: 800, height: 600 });
});
it('exports PNGs at least 1600 wide by whole-pixel scaling', () => {
  expect(defaultPngScale(320)).toBe(5);
  expect(defaultPngScale(1024)).toBe(2);
});
it('explains a missing WebGL2 in plain words', () => {
  const e = new EngineError('webgl2-unavailable');
  expect(e.code).toBe('webgl2-unavailable');
  expect(e.message).toBe('This browser does not support WebGL2, which Vibe Curator needs to render.');
});
it('keeps energy between 0.25 and 0.75', () => {
  for (const t of [0, 30, 60, 90, 120]) { expect(energyAt(t)).toBeGreaterThanOrEqual(0.25); expect(energyAt(t)).toBeLessThanOrEqual(0.75); }
});
```

- [ ] **Step 2: Run to verify failure.** Expected: FAIL, module not found.
- [ ] **Step 3: Implement `program.ts`, `shaders.ts` and `renderer.ts`.** `program.ts` exposes `compileFragment(gl, source): { ok: boolean; log: string }` and `linkProgram(gl, vertexSource, fragmentSource): WebGLProgram`.
- [ ] **Step 4: Run tests and typecheck.** Expected: PASS. GPU behaviour is verified in Task 7.
- [ ] **Step 5: Commit.** Message: `Add the WebGL2 renderer with GPU and CPU dither paths`.

---

### Task 7: In-page self-test

**Files:**
- Create: `packages/engine/src/selftest.ts`
- Create (minimal, extended in Task 8): `packages/playground/package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`

**Interfaces:**
- Consumes: `createRenderer`, `ditherThreshold`, `makeThreshold`, `resolvePalette`, `BUILTIN_EFFECTS`, `defaultScene`.
- Produces:

```ts
export interface SelfTestRow { name: string; ok: boolean; detail: string }
export function runSelfTest(): Promise<SelfTestRow[]>;
```

Checks, each one row:

1. For each of `bayer2`, `bayer4`, `bayer8`, `blue-noise`, `halftone`, with palettes `mono` and `dusk8`: build a 256×144 canvas source (horizontal black-to-white ramp, with a red-to-blue vertical tint), render it on a 256×144 canvas at grid 256 with no motion and no effects, and compare `readGrid()` with `ditherThreshold` run on the same source pixels. Pass when at most 1% of pixels differ. Ten rows.
2. Each of the seven built-in effects returns `ok: true` from `checkEffect`. Seven rows.
3. `floyd-steinberg` and `atkinson` with `dusk8`: every pixel of `readGrid()` is a palette colour. Two rows.
4. A source canvas that is fully transparent renders as the darkest palette colour everywhere. One row.
5. A deliberately broken effect (`vec4 effect(vec2 uv, vec4 src){ return nope; }`) returns `ok: false` with a non-empty log, and `setScene` with it reports an error starting `effects[0]:`. One row.

Playground wiring: `vite.config.ts` sets `base: './'` and aliases `@vibe-curator/engine` to `../engine/src/index.ts`. Scripts: `dev`, `build`, `preview`, `test` (`vitest run`). When the URL has `?selftest=1`, `main.ts` runs `runSelfTest()`, renders the rows as a table, stores them on `window.__selftest`, and sets `document.title` to `selftest: pass` or `selftest: fail`. If `createRenderer` throws, the page shows the error's message.

- [ ] **Step 1: Implement `selftest.ts` and the minimal playground.**
- [ ] **Step 2: Run it.** `npm --prefix packages/playground install && npm --prefix packages/playground run dev`, open `http://localhost:5173/?selftest=1`. Expected: title `selftest: pass`, 21 rows, all ok.
- [ ] **Step 3: Fix any GPU and CPU mismatch in the shader, not by loosening the 1% tolerance.** Re-run until all rows pass.
- [ ] **Step 4: Commit.** Message: `Add an in-page self-test that checks GPU dithering against the reference`.

---

### Task 8: The playground page

**Files:**
- Create: `packages/playground/src/source.ts`, `src/ui.ts`, `src/looks.ts`, `src/prompt.ts`, `src/style.css`, `public/sample.png`
- Modify: `packages/playground/index.html`, `packages/playground/src/main.ts`
- Test: `packages/playground/test/prompt.test.ts`, `packages/playground/test/looks.test.ts`, `packages/playground/test/source.test.ts`

**Interfaces:**
- Consumes: the engine's public exports.
- Produces:

```ts
// looks.ts
export interface Look { id: string; label: string; apply(scene: Scene): Scene }
export const LOOKS: Look[];
// prompt.ts
export function buildAgentPrompt(scene: Scene): string;
// source.ts
export type SourceKind = 'image' | 'video' | 'unsupported';
export function kindOfFile(type: string): SourceKind;       // by MIME type
export function loadSource(file: File): Promise<{ kind: 'image' | 'video'; element: HTMLImageElement | HTMLVideoElement }>;
```

Looks (exact):

| id | Label | Dither | Palette |
|---|---|---|---|
| `bayer-1bit` | 1-bit Bayer | `bayer4`, grid 320 | `mono` |
| `blue-mono` | Blue noise | `blue-noise`, grid 480 | `mono` |
| `newsprint` | Newsprint dots | `halftone`, grid 640, cell 6, angle 45 | `ink-paper` |
| `atkinson` | Atkinson | `atkinson`, grid 320 | `mono` |
| `dusk` | Dusk, 8 colours | `bayer8`, grid 320 | `dusk8` |
| `moss` | Moss handheld | `bayer4`, grid 240 | `moss4` |
| `auto` | Own colours | `blue-noise`, grid 400 | auto, count 8 |

Each `apply` changes only `dither` and `palette` and returns a scene that passes `validateScene`.

Page behaviour:

- Empty state: a drop zone with the text `Drop an image or video` and a `Try the sample` button that loads `sample.png`.
- Dropping or choosing a file: images and videos load; anything else shows `That file type is not supported. Use an image or a video.` Videos play muted, looped, inline.
- Controls: look buttons; sliders for Pixel size (grid, 64–1024), Strength, Grain motion (animate); Motion select (Still, Drift, Flow) with Amount and Speed; palette select (the six presets, Own colours, Custom) with a hex list field for Custom; a checkbox and Intensity slider per built-in effect.
- Every control change builds a new scene and calls `setScene`. If it fails, the errors appear under the controls and the last good scene keeps rendering.
- Buttons: `Save PNG` (downloads `vibe-curator.png` from `toPNG()`), `Copy prompt for your agent` (copies `buildAgentPrompt(scene)`), `Copy scene` (copies the scene JSON, 2-space indent).
- The canvas fills the area beside the controls and re-renders on resize. Rendering uses `requestAnimationFrame`.
- If `createRenderer` throws, the page shows the error's message in place of the canvas.
- Visual style follows the existing Vibe Curator look in `src/style.css` at the repository root (dark surface, same font stack and accent). Read it for values; do not import it.
- `buildAgentPrompt` returns, in order: one sentence saying what to do (`Write one visual effect for the Vibe Curator scene below.`), `EFFECT_CONTRACT`, the heading `Current scene:` and the scene JSON, and a closing line asking for the `effect` function plus up to four labelled params.

- [ ] **Step 1: Write the failing tests**

```ts
// prompt.test.ts
it('includes the contract and the current scene', () => {
  const scene = defaultScene({ kind: 'image', ref: 'a.png' });
  const p = buildAgentPrompt(scene);
  expect(p).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(p).toContain(JSON.stringify(scene, null, 2));
  expect(p.indexOf('Current scene:')).toBeGreaterThan(p.indexOf('vec4 effect'));
});
// looks.test.ts
it('has seven looks that all produce valid scenes and touch only dither and palette', () => {
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  expect(LOOKS.length).toBe(7);
  for (const look of LOOKS) {
    const s = look.apply(base);
    expect(validateScene(s).ok).toBe(true);
    expect(s.motion).toEqual(base.motion); expect(s.effects).toEqual(base.effects); expect(s.source).toEqual(base.source);
  }
});
// source.test.ts
it('sorts files by MIME type', () => {
  expect(kindOfFile('image/png')).toBe('image');
  expect(kindOfFile('video/mp4')).toBe('video');
  expect(kindOfFile('application/pdf')).toBe('unsupported');
  expect(kindOfFile('')).toBe('unsupported');
});
```

- [ ] **Step 2: Run to verify failure.** `npm --prefix packages/playground test`. Expected: FAIL, modules not found.
- [ ] **Step 3: Implement the modules and the page.**
- [ ] **Step 4: Run the unit tests.** Expected: PASS.
- [ ] **Step 5: Verify in a browser.** Run the dev server and confirm each of these by doing it:
  - `Try the sample` shows the fish image dithered; each of the seven looks visibly changes it.
  - Drift and Flow move the image; Grain motion above 0 makes the pattern shimmer; at 0 it is still.
  - Turning on a built-in effect changes the picture; Intensity scales it.
  - `Save PNG` downloads a PNG at least 1600 pixels wide with hard pixel edges.
  - Dropping a video plays it dithered. Dropping a PDF shows the unsupported message.
  - Typing `#12` into the custom palette shows the validation message and the picture keeps rendering.
  - `?selftest=1` still reports `selftest: pass`.
  - The browser console shows no errors and the network panel shows no request to any host other than localhost.
- [ ] **Step 6: Build and check the root.** `npm --prefix packages/playground run build` produces `packages/playground/dist`; then `npm run build` at the repository root. Expected: both succeed, and `git status` shows no change outside `packages/` and `docs/`.
- [ ] **Step 7: Commit.** Message: `Add the playground page: drop a file, pick a look, save a PNG`.
