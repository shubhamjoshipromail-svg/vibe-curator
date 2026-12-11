/**
 * The effect creator: describe an effect, get a working shader with sliders.
 * The model's answer is compiled straight away; if the compiler objects, its
 * log goes back to the model for another try. This is the original studio's
 * GEN-EFFECT, run on the person's own key.
 */
import { EFFECT_CONTRACT, SCENE_CONTRACT, type Scene, type SceneEffect } from '@vibe-curator/engine';
import { extractJson } from './json';

export const EFFECT_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short kebab-case identifier, e.g. "drifting-scanlines".' },
    notes: { type: 'string', description: 'One line describing what the effect does.' },
    glsl: { type: 'string', description: 'The vec4 effect(vec2 uv, vec4 src) function and any helpers.' },
    params: {
      type: 'array',
      description: 'Two to four tunable knobs, in uP0..uP3 order, that the shader actually uses.',
      items: {
        type: 'object',
        properties: { label: { type: 'string' }, min: { type: 'number' }, max: { type: 'number' }, value: { type: 'number' } },
        required: ['label', 'min', 'max', 'value'],
        additionalProperties: false,
      },
    },
  },
  required: ['name', 'notes', 'glsl', 'params'],
  additionalProperties: false,
};

export interface EffectRequest {
  prompt: string;
  /** The scene's colours, dark to light, as #rrggbb. */
  palette: string[];
  /** An effect to change instead of writing a new one. */
  previous?: Pick<SceneEffect, 'name' | 'glsl' | 'params'>;
}
export interface EffectDeps {
  ask(system: string, user: string): Promise<string>;
  check(glsl: string): { ok: boolean; log: string };
  onAttempt?(attempt: number): void;
}
export interface EffectResult { effect: SceneEffect; notes: string; attempts: number }

const MAX_ATTEMPTS = 3;

function parse(text: string, keepName?: string): { effect: SceneEffect; notes: string } {
  const raw = extractJson(text) as Record<string, unknown>;
  if (typeof raw.glsl !== 'string' || !raw.glsl.trim()) throw new Error('The model did not answer in the expected form. Try again, or pick another model under Keys.');
  const params = (Array.isArray(raw.params) ? raw.params : []).slice(0, 4).flatMap((p) => {
    const q = p as Record<string, unknown>;
    const min = Number(q.min), max = Number(q.max);
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [];
    const value = Number(q.value);
    return [{ label: String(q.label ?? 'Amount').slice(0, 40), min, max, value: Math.min(max, Math.max(min, Number.isFinite(value) ? value : min)) }];
  });
  const name = keepName ?? (String(raw.name ?? 'effect').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'effect');
  return { effect: { name, glsl: raw.glsl, params, intensity: 1, enabled: true }, notes: String(raw.notes ?? '') };
}

export async function createEffect(req: EffectRequest, deps: EffectDeps): Promise<EffectResult> {
  const base = [
    req.previous
      ? `Change this existing effect as asked: ${req.prompt}\n\nThe effect now:\n\n${req.previous.glsl}\n\nIts sliders, in uP0..uP3 order: ${JSON.stringify(req.previous.params)}\n\nReturn the whole corrected function, not a diff.`
      : `Effect requested: ${req.prompt}`,
    req.palette.length ? `\nThe scene's palette ramp (dark to light), available via palette(0..7):\n${req.palette.join(', ')}` : '',
  ].join('\n');

  let failed: { glsl: string; error: string } | undefined;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    deps.onAttempt?.(attempt);
    const user = failed
      ? `${base}\n\nYour previous attempt was rejected. Here it is:\n\n${failed.glsl}\n\nIt failed with:\n\n${failed.error}\n\nLine numbers refer to your code, not the harness. Fix the cause and return the corrected function.`
      : base;
    const parsed = parse(await deps.ask(EFFECT_CONTRACT, user), req.previous?.name);
    const checked = deps.check(parsed.effect.glsl);
    if (checked.ok) return { ...parsed, attempts: attempt };
    failed = { glsl: parsed.effect.glsl, error: checked.log };
  }
  throw new Error(`The model could not write an effect that compiles in three tries. The last complaint was:\n${failed?.error ?? ''}`);
}

export interface GeneratedRequest {
  prompt: string;
  /** A generated scene to change instead of writing a new one. */
  previous?: { name: string; glsl: string; params: SceneEffect['params'] };
}
export interface GeneratedResult { name: string; generator: NonNullable<Scene['generator']>; notes: string; attempts: number }

/** Write a whole animated picture as code: the same compile-and-retry loop, against the scene contract. */
export async function createGeneratedScene(req: GeneratedRequest, deps: EffectDeps): Promise<GeneratedResult> {
  const base = req.previous
    ? `Change this existing scene as asked: ${req.prompt}\n\nThe scene now:\n\n${req.previous.glsl}\n\nIts sliders, in uP0..uP3 order: ${JSON.stringify(req.previous.params)}\n\nReturn the whole corrected code, not a diff.`
    : `Scene requested: ${req.prompt}`;
  let failed: { glsl: string; error: string } | undefined;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    deps.onAttempt?.(attempt);
    const user = failed
      ? `${base}\n\nYour previous attempt was rejected. Here it is:\n\n${failed.glsl}\n\nIt failed with:\n\n${failed.error}\n\nLine numbers refer to your code, not the harness. Fix the cause and return the whole corrected code.`
      : base;
    const { effect, notes } = parse(await deps.ask(SCENE_CONTRACT, user), req.previous?.name);
    const checked = deps.check(effect.glsl);
    if (checked.ok) return { name: effect.name, generator: { glsl: effect.glsl, params: effect.params }, notes, attempts: attempt };
    failed = { glsl: effect.glsl, error: checked.log };
  }
  throw new Error(`The model could not write a scene that compiles in three tries. The last complaint was:\n${failed?.error ?? ''}`);
}
