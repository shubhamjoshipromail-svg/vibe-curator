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

export interface Scene {
  version: 1;
  source: { kind: 'image' | 'video'; ref: string };
  motion: { kind: 'none' | 'drift' | 'flow'; amount: number; speed: number };
  effects: SceneEffect[];
  dither: { mode: DitherMode; grid: number; strength: number; animate: number; cell: number; angle: number };
  palette: ScenePalette;
  /** Brightness and contrast before dithering, each -1..1. Left out means neutral. */
  tone?: { brightness: number; contrast: number };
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
    oneOf(source.kind, 'source.kind', ['image', 'video']);
    if (typeof source.ref !== 'string') errors.push(`source.ref must be text (got ${show(source.ref)})`);
  }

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
    if (effects.length > 8) errors.push(`effects can hold at most 8 entries (got ${effects.length})`);
    effects.forEach((e: unknown, i: number) => {
      const p = `effects[${i}]`;
      if (!isObj(e)) { errors.push(`${p} must be an object`); return; }
      if (typeof e.name !== 'string') errors.push(`${p}.name must be text (got ${show(e.name)})`);
      if (typeof e.glsl !== 'string') errors.push(`${p}.glsl must be text (got ${show(e.glsl)})`);
      if (typeof e.enabled !== 'boolean') errors.push(`${p}.enabled must be true or false (got ${show(e.enabled)})`);
      num(e.intensity, `${p}.intensity`, 0, 1);
      if (!Array.isArray(e.params)) { errors.push(`${p}.params must be a list`); return; }
      if (e.params.length > 4) errors.push(`${p}.params can hold at most 4 entries (got ${e.params.length})`);
      e.params.forEach((param: unknown, j: number) => {
        const q = `${p}.params[${j}]`;
        if (!isObj(param)) { errors.push(`${q} must be an object`); return; }
        if (typeof param.label !== 'string') errors.push(`${q}.label must be text (got ${show(param.label)})`);
        const { min, max, value } = param;
        if (typeof min !== 'number' || typeof max !== 'number' || typeof value !== 'number'
          || !Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(value)) {
          errors.push(`${q} needs numeric min, max and value`);
        } else if (min > max || value < min || value > max) {
          errors.push(`${q}.value must be between its min ${min} and max ${max} (got ${value})`);
        }
      });
    });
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
