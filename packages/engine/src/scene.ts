/**
 * The scene document: the one contract between an agent, the page and export.
 *
 * Validation reports every problem at once and names the field, because the
 * reader is usually an agent that will fix all of them in its next attempt.
 * Out-of-range values are errors, never silently clamped: a clamp would make
 * the picture differ from the document that claims to describe it.
 */

export type DitherMode =
  | 'none' | 'bayer2' | 'bayer4' | 'bayer8' | 'blue-noise'
  | 'halftone' | 'floyd-steinberg' | 'atkinson';

export const DITHER_MODES: DitherMode[] = [
  'none', 'bayer2', 'bayer4', 'bayer8', 'blue-noise', 'halftone', 'floyd-steinberg', 'atkinson',
];

export interface EffectParam { label: string; min: number; max: number; value: number }

export interface SceneEffect {
  name: string;
  glsl: string;
  params: EffectParam[];
  intensity: number;
  enabled: boolean;
}

export type ScenePalette =
  | { kind: 'preset'; name: string }
  | { kind: 'custom'; colors: string[] }
  | { kind: 'auto'; count: number };

export type TreatmentKind = 'motion-cells' | 'edge-echo' | 'tracked-grid';
export const TREATMENT_KINDS: TreatmentKind[] = ['motion-cells', 'edge-echo', 'tracked-grid'];

/** A treatment redraws the picture from its own movement, edges and light. */
export interface Treatment {
  kind: TreatmentKind;
  enabled: boolean;
  /** Size of each drawn cell, 4..48, in pixels of a 960-wide picture. */
  cellSize: number;
  /** Seconds a detected movement takes to fade, 0.05..4. */
  trail: number;
  glow: number;
  /** Share of cells that are drawn, 0..1. */
  density: number;
  /** Sensitivity to movement and edges, 0..3. */
  response: number;
  color: string;
  /** How much of the untouched picture stays underneath, 0..1. */
  sourceVisibility: number;
}

export type LivingKind = 'rain' | 'fire' | 'light-flicker';
export const LIVING_KINDS: LivingKind[] = ['rain', 'fire', 'light-flicker'];

/** Movement tied to one part of a still: rain in the sky, sway in a flame, flicker around a lamp. */
export interface LivingEffect {
  kind: LivingKind;
  enabled: boolean;
  /** Where it applies, as fractions of the picture. */
  region: { x: number; y: number; width: number; height: number };
  /** Optional outline inside the region, 3 to 64 points, as fractions of the picture. */
  mask?: { x: number; y: number }[];
  intensity: number;
  speed: number;
  color?: string;
}

/** The six controls named for a feeling, each 0..1. */
export interface Feel { mood: number; motion: number; depth: number; glow: number; atmosphere: number; intensity: number }
export const FEEL_KEYS = ['mood', 'motion', 'depth', 'glow', 'atmosphere', 'intensity'] as const;
export const DEFAULT_FEEL: Feel = { mood: 0.5, motion: 0.5, depth: 0.25, glow: 0.3, atmosphere: 0.2, intensity: 0.6 };

export type AmbienceKind = 'none' | 'rain' | 'wind' | 'fire' | 'room' | 'water';
export interface SceneAudio {
  ambience: { kind: AmbienceKind; gain: number };
  music: { gain: number };
  master: { gain: number };
}
export const DEFAULT_AUDIO: SceneAudio = { ambience: { kind: 'none', gain: 0.4 }, music: { gain: 0.65 }, master: { gain: 0.8 } };

export const PROCEDURAL_SOURCES = ['living-koi', 'drifting-cloud', 'blooming-flower'] as const;
/** Longest code a generated scene may carry. */
export const MAX_GENERATOR_CHARS = 40000;
export const QUALITY_TIERS = ['light', 'balanced', 'full'] as const;

export interface Scene {
  version: 1;
  /**
   * A picture or clip, a built-in animated scene (`procedural`, ref one of
   * PROCEDURAL_SOURCES), or a picture made entirely by code (`generated`, ref
   * its name, code in `generator`).
   */
  source: { kind: 'image' | 'video' | 'procedural' | 'generated'; ref: string };
  /** The code of a generated scene: one GLSL function `vec4 scene(vec2 uv)` and up to four sliders, read as uP0..uP3. */
  generator?: { glsl: string; params: EffectParam[] };
  motion: { kind: 'none' | 'drift' | 'flow'; amount: number; speed: number };
  effects: SceneEffect[];
  dither: { mode: DitherMode; grid: number; strength: number; animate: number; cell: number; angle: number };
  palette: ScenePalette;
  /** Brightness and contrast before dithering, each -1..1. Left out means neutral. */
  tone?: { brightness: number; contrast: number };
  /** Redraw the picture from its own movement and edges. At most 4. */
  treatments?: Treatment[];
  /** Movement tied to parts of a still. At most 8. */
  living?: LivingEffect[];
  feel?: Feel;
  /** Sound levels and the ambience bed. A music track, if any, travels in the scene file. */
  audio?: SceneAudio;
  /** How hard to work: light 15, balanced 30, full 60 frames a second. Left out means balanced. */
  quality?: 'light' | 'balanced' | 'full';
}

export type ValidateResult = { ok: true; scene: Scene } | { ok: false; errors: string[] };

/** Kept here, not in palette.ts, so validation has no import cycle. */
export const PRESET_PALETTE_NAMES = ['mono', 'ink-paper', 'greys4', 'moss4', 'ember4', 'dusk8'] as const;

export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function show(v: unknown): string {
  return typeof v === 'string' ? JSON.stringify(v) : String(v);
}

export function validateScene(input: unknown): ValidateResult {
  const errors: string[] = [];
  if (!isObj(input)) return { ok: false, errors: ['scene must be an object'] };

  const num = (v: unknown, path: string, min: number, max: number) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) {
      errors.push(`${path} must be a number from ${min} to ${max} (got ${show(v)})`);
    }
  };
  const whole = (v: unknown, path: string, min: number, max: number) => {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) {
      errors.push(`${path} must be a whole number from ${min} to ${max} (got ${show(v)})`);
    }
  };
  const oneOf = (v: unknown, path: string, options: readonly string[]) => {
    if (typeof v !== 'string' || !options.includes(v)) {
      errors.push(`${path} must be one of ${options.join(', ')} (got ${show(v)})`);
    }
  };

  if (input.version !== 1) errors.push(`version must be 1 (got ${show(input.version)})`);

  const source = input.source;
  if (!isObj(source)) errors.push('source must be an object');
  else {
    oneOf(source.kind, 'source.kind', ['image', 'video', 'procedural', 'generated']);
    if (source.kind === 'procedural') oneOf(source.ref, 'source.ref', PROCEDURAL_SOURCES);
    if (typeof source.ref !== 'string') errors.push(`source.ref must be text (got ${show(source.ref)})`);
  }

  const slider = (param: unknown, q: string) => {
    if (!isObj(param)) { errors.push(`${q} must be an object`); return; }
    if (typeof param.label !== 'string') errors.push(`${q}.label must be text (got ${show(param.label)})`);
    const { min, max, value } = param;
    if (typeof min !== 'number' || typeof max !== 'number' || typeof value !== 'number'
      || !Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(value)) {
      errors.push(`${q} needs numeric min, max and value`);
    } else if (min > max || value < min || value > max) {
      errors.push(`${q}.value must be between its min ${min} and max ${max} (got ${value})`);
    }
  };

  const motion = input.motion;
  if (!isObj(motion)) errors.push('motion must be an object');
  else {
    oneOf(motion.kind, 'motion.kind', ['none', 'drift', 'flow']);
    num(motion.amount, 'motion.amount', 0, 0.2);
    num(motion.speed, 'motion.speed', 0, 4);
  }

  const effects = input.effects;
  if (!Array.isArray(effects)) errors.push('effects must be a list');
  else {
    if (effects.length > 16) errors.push(`effects can hold at most 16 entries (got ${effects.length})`);
    effects.forEach((e: unknown, i: number) => {
      const p = `effects[${i}]`;
      if (!isObj(e)) { errors.push(`${p} must be an object`); return; }
      if (typeof e.name !== 'string') errors.push(`${p}.name must be text (got ${show(e.name)})`);
      if (typeof e.glsl !== 'string') errors.push(`${p}.glsl must be text (got ${show(e.glsl)})`);
      if (typeof e.enabled !== 'boolean') errors.push(`${p}.enabled must be true or false (got ${show(e.enabled)})`);
      num(e.intensity, `${p}.intensity`, 0, 1);
      if (!Array.isArray(e.params)) { errors.push(`${p}.params must be a list`); return; }
      if (e.params.length > 4) errors.push(`${p}.params can hold at most 4 entries (got ${e.params.length})`);
      e.params.forEach((param: unknown, j: number) => slider(param, `${p}.params[${j}]`));
    });
  }

  const generated = isObj(source) && source.kind === 'generated';
  const generator = input.generator;
  if (generated) {
    if (!isObj(generator)) errors.push('generator must be an object with glsl and params when source.kind is "generated"');
    else {
      if (typeof generator.glsl !== 'string') errors.push(`generator.glsl must be text (got ${show(generator.glsl)})`);
      else if (generator.glsl.length > MAX_GENERATOR_CHARS) errors.push(`generator.glsl can be at most ${MAX_GENERATOR_CHARS} characters (got ${generator.glsl.length})`);
      if (!Array.isArray(generator.params)) errors.push('generator.params must be a list');
      else {
        if (generator.params.length > 4) errors.push(`generator.params can hold at most 4 entries (got ${generator.params.length})`);
        generator.params.forEach((param: unknown, j: number) => slider(param, `generator.params[${j}]`));
      }
    }
    const on = (v: unknown) => Array.isArray(v) && v.some((x) => isObj(x) && x.enabled === true);
    if (on(input.treatments)) errors.push('treatments need a picture, clip or built-in scene; a generated scene draws its own movement');
    if (on(input.living)) errors.push('living effects need a picture, clip or built-in scene; a generated scene draws its own movement');
  } else if (generator !== undefined) {
    errors.push('generator is only used when source.kind is "generated"');
  }

  const dither = input.dither;
  if (!isObj(dither)) errors.push('dither must be an object');
  else {
    oneOf(dither.mode, 'dither.mode', DITHER_MODES);
    whole(dither.grid, 'dither.grid', 16, 1024);
    num(dither.strength, 'dither.strength', 0, 1);
    num(dither.animate, 'dither.animate', 0, 1);
    num(dither.cell, 'dither.cell', 2, 32);
    num(dither.angle, 'dither.angle', 0, 180);
  }

  const palette = input.palette;
  if (!isObj(palette)) errors.push('palette must be an object');
  else if (palette.kind === 'preset') {
    oneOf(palette.name, 'palette.name', PRESET_PALETTE_NAMES);
  } else if (palette.kind === 'custom') {
    const colors = palette.colors;
    if (!Array.isArray(colors)) errors.push('palette.colors must be a list');
    else {
      if (colors.length < 2 || colors.length > 16) {
        errors.push(`palette.colors needs 2 to 16 colours (got ${colors.length})`);
      }
      colors.forEach((c: unknown, i: number) => {
        if (typeof c !== 'string' || !HEX_COLOR.test(c)) {
          errors.push(`palette.colors[${i}] must look like #rrggbb (got ${show(c)})`);
        }
      });
    }
  } else if (palette.kind === 'auto') {
    whole(palette.count, 'palette.count', 2, 16);
  } else {
    errors.push(`palette.kind must be one of preset, custom, auto (got ${show(palette.kind)})`);
  }

  const hex = (v: unknown, path: string) => {
    if (typeof v !== 'string' || !HEX_COLOR.test(v)) errors.push(`${path} must be a colour like "#a1b2c3" (got ${show(v)})`);
  };
  const flag = (v: unknown, path: string) => {
    if (typeof v !== 'boolean') errors.push(`${path} must be true or false (got ${show(v)})`);
  };
  const list = (v: unknown, path: string, max: number, each: (item: Obj, p: string) => void) => {
    if (v === undefined) return;
    if (!Array.isArray(v)) { errors.push(`${path} must be a list`); return; }
    if (v.length > max) errors.push(`${path} can hold at most ${max} entries (got ${v.length})`);
    v.forEach((item, i) => (isObj(item) ? each(item, `${path}[${i}]`) : errors.push(`${path}[${i}] must be an object`)));
  };

  list(input.treatments, 'treatments', 4, (t, p) => {
    oneOf(t.kind, `${p}.kind`, TREATMENT_KINDS);
    flag(t.enabled, `${p}.enabled`);
    num(t.cellSize, `${p}.cellSize`, 4, 48);
    num(t.trail, `${p}.trail`, 0.05, 4);
    num(t.glow, `${p}.glow`, 0, 1);
    num(t.density, `${p}.density`, 0, 1);
    num(t.response, `${p}.response`, 0, 3);
    hex(t.color, `${p}.color`);
    num(t.sourceVisibility, `${p}.sourceVisibility`, 0, 1);
  });

  list(input.living, 'living', 8, (l, p) => {
    oneOf(l.kind, `${p}.kind`, LIVING_KINDS);
    flag(l.enabled, `${p}.enabled`);
    num(l.intensity, `${p}.intensity`, 0, 1);
    num(l.speed, `${p}.speed`, 0, 4);
    if (l.color !== undefined) hex(l.color, `${p}.color`);
    if (!isObj(l.region)) errors.push(`${p}.region must be an object with x, y, width and height`);
    else for (const k of ['x', 'y', 'width', 'height']) num(l.region[k], `${p}.region.${k}`, 0, 1);
    if (l.mask !== undefined) {
      if (!Array.isArray(l.mask) || l.mask.length < 3 || l.mask.length > 64) errors.push(`${p}.mask must be a list of 3 to 64 points`);
      else l.mask.forEach((pt, j) => {
        if (!isObj(pt)) errors.push(`${p}.mask[${j}] must be an object with x and y`);
        else { num(pt.x, `${p}.mask[${j}].x`, 0, 1); num(pt.y, `${p}.mask[${j}].y`, 0, 1); }
      });
    }
  });

  if (input.feel !== undefined) {
    const feel = input.feel;
    if (!isObj(feel)) errors.push('feel must be an object');
    else for (const k of FEEL_KEYS) num(feel[k], `feel.${k}`, 0, 1);
  }

  if (input.audio !== undefined) {
    const audio = input.audio;
    if (!isObj(audio) || !isObj(audio.ambience) || !isObj(audio.music) || !isObj(audio.master)) {
      errors.push('audio must be an object with ambience, music and master');
    } else {
      oneOf(audio.ambience.kind, 'audio.ambience.kind', ['none', 'rain', 'wind', 'fire', 'room', 'water']);
      num(audio.ambience.gain, 'audio.ambience.gain', 0, 1);
      num(audio.music.gain, 'audio.music.gain', 0, 1);
      num(audio.master.gain, 'audio.master.gain', 0, 1);
    }
  }

  if (input.quality !== undefined) oneOf(input.quality, 'quality', QUALITY_TIERS);

  if (input.tone !== undefined) {
    const tone = input.tone;
    if (!isObj(tone)) errors.push('tone must be an object');
    else {
      num(tone.brightness, 'tone.brightness', -1, 1);
      num(tone.contrast, 'tone.contrast', -1, 1);
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true, scene: input as unknown as Scene };
}

export function defaultScene(source: Scene['source']): Scene {
  return {
    version: 1,
    source,
    motion: { kind: 'none', amount: 0.03, speed: 0.75 },
    effects: [],
    dither: { mode: 'bayer4', grid: 320, strength: 1, animate: 0, cell: 6, angle: 45 },
    palette: { kind: 'preset', name: 'mono' },
    tone: { brightness: 0, contrast: 0 },
  };
}

/**
 * Seconds after which the scene's motion is back where it started, for loops.
 * Capped at 8 so exports stay small; a still scene gets 4. Effects keep their
 * own time and are not guaranteed to loop.
 */
export function loopSeconds(scene: Scene): number {
  const { kind, speed } = scene.motion;
  if (kind === 'none' || speed <= 0) return 4;
  const period = (kind === 'flow' ? 2 * Math.PI : 4 * Math.PI) / speed;
  return Math.min(8, period);
}
