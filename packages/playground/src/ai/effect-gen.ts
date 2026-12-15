/**
 * The effect creator: describe an effect, get a working shader with sliders.
 * The model's answer is compiled straight away; if the compiler objects, its
 * log goes back to the model for another try. This is the original studio's
 * GEN-EFFECT, run on the person's own key.
 */
import { EFFECT_CONTRACT, SCENE_CONTRACT, type Scene, type SceneEffect } from '@vibe-curator/engine';
import { extractJson } from './json';
import { applyEdits } from '../knobs';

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
  ask(system: string, user: string, image?: Picture): Promise<string>;
  check(glsl: string): { ok: boolean; log: string };
  onAttempt?(attempt: number): void;
  /** Run a generated scene and return pictures of it, with anything measured about them. */
  look?(generator: NonNullable<Scene['generator']>): Promise<{ image: Picture; notes: string }>;
  /** How many times the model is shown its own scene and asked to improve it. */
  rounds?: number;
  onReview?(round: number): void;
  /** Each version that works, and each time its frames are rendered, as they happen. */
  onStep?(step: MakingStep): void;
}
export interface Picture { mime: string; base64: string }
/** One moment in the making of a scene: a draft that compiles (with what the model said about it), or the frames of that draft. */
export type MakingStep =
  | { kind: 'draft'; number: number; notes: string }
  | { kind: 'look'; number: number; image: Picture; measured: string };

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
export interface GeneratedResult { name: string; generator: NonNullable<Scene['generator']>; notes: string; attempts: number; reviews: number }

/**
 * The difference between a scene written blind and one somebody looked at: the
 * model is shown frames of what it made and has to find what is wrong with them.
 */
export const SCENE_REVIEW = `${SCENE_CONTRACT}

YOU ARE NOW REVIEWING A SCENE YOU WROTE. You could not see it when you wrote it; now you can.
The attached picture holds four frames of it running, as the person sees it: top left at 3.0 s, top
right at 3.4 s, bottom left at 21.0 s, bottom right at 64.0 s. The last two are far apart on purpose: the
subject must still be there, and nothing may have drifted away or frozen. The two top frames are close together
on purpose: compare them to see which way each thing is moving.

Look at it as a strict art director who did not write it and owes it nothing.
1. Say what you actually see, not what the code intends. Could a stranger name the subject at once?
2. Go through the physics checklist against the frames AND the code. Wrong-way motion, reflections
   that are not mirrors, light with no source, and things that pop or cut are the usual faults.
3. Compare the frames. Does the subject change shape as a living thing would, or only slide? Is
   anything stuck? Is there a part of the picture where nothing ever happens?
4. Judge the picture: too dark, too empty, subject too small, muddy tones, one flat layer.
Put the faults you found in notes, one short sentence each. Then return the WHOLE corrected code:
fix every fault, then make the one change that would most improve how alive and readable it looks.
Keep what already works, keep the name, and keep the sliders unless one is useless.`;

/** Write a whole animated picture as code: compile and retry, then look and revise. */
export async function createGeneratedScene(req: GeneratedRequest, deps: EffectDeps): Promise<GeneratedResult> {
  const base = req.previous
    ? `Change this existing scene as asked: ${req.prompt}\n\nThe scene now:\n\n${req.previous.glsl}\n\nIts sliders, in uP0..uP3 order: ${JSON.stringify(req.previous.params)}\n\nReturn the whole corrected code, not a diff.`
    : `Scene requested: ${req.prompt}`;
  const rejected = (f: { glsl: string; error: string }) => `Your previous attempt was rejected. Here it is:\n\n${f.glsl}\n\nIt failed with:\n\n${f.error}\n\nLine numbers refer to your code, not the harness. Fix the cause and return the whole corrected code.`;
  let best: Omit<GeneratedResult, 'reviews'> | undefined;
  let failed: { glsl: string; error: string } | undefined;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS && !best; attempt++) {
    deps.onAttempt?.(attempt);
    const { effect, notes } = parse(await deps.ask(SCENE_CONTRACT, failed ? `${base}\n\n${rejected(failed)}` : base), req.previous?.name);
    const checked = deps.check(effect.glsl);
    if (checked.ok) { best = { name: effect.name, generator: { glsl: effect.glsl, params: effect.params }, notes, attempts: attempt }; deps.onStep?.({ kind: 'draft', number: 1, notes }); }
    else failed = { glsl: effect.glsl, error: checked.log };
  }
  if (!best) throw new Error(`The model could not write a scene that compiles in three tries. The last complaint was:\n${failed?.error ?? ''}`);

  // From here on there is always a scene that works, so nothing below may lose it.
  let reviews = 0;
  for (let round = 1; deps.look && round <= (deps.rounds ?? 0); round++) {
    try {
      const seen = await deps.look(best.generator);
      deps.onStep?.({ kind: 'look', number: round, image: seen.image, measured: seen.notes });
      deps.onReview?.(round);
      const user = `The person asked for: ${req.prompt}\n\n${seen.notes ? `Measured from the frames: ${seen.notes}\n\n` : ''}The scene as it stands:\n\n${best.generator.glsl}\n\nIts sliders, in uP0..uP3 order: ${JSON.stringify(best.generator.params)}`;
      let next = parse(await deps.ask(SCENE_REVIEW, user, seen.image), best.name);
      let checked = deps.check(next.effect.glsl);
      if (!checked.ok) {
        next = parse(await deps.ask(SCENE_CONTRACT, `${base}\n\n${rejected({ glsl: next.effect.glsl, error: checked.log })}`), best.name);
        checked = deps.check(next.effect.glsl);
      }
      if (!checked.ok) break;
      best = { ...best, generator: { glsl: next.effect.glsl, params: next.effect.params }, notes: next.notes || best.notes };
      reviews = round;
      deps.onStep?.({ kind: 'draft', number: round + 1, notes: next.notes });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') throw err;
      break;
    }
  }
  return { ...best, reviews };
}

export const TWEAK_SCHEMA = {
  type: 'object',
  properties: {
    notes: { type: 'string', description: 'One short sentence saying what you changed.' },
    edits: {
      type: 'array',
      description: 'The smallest set of replacements that makes the change.',
      items: {
        type: 'object',
        properties: { find: { type: 'string', description: 'Text copied exactly from the code, long enough to match one place only.' }, replace: { type: 'string' } },
        required: ['find', 'replace'],
        additionalProperties: false,
      },
    },
    params: { ...EFFECT_SCHEMA.properties.params, description: 'Only when the sliders themselves change: the whole new list, in uP0..uP3 order.' },
  },
  required: ['notes', 'edits'],
  additionalProperties: false,
};

const SCENE_TWEAK = `${SCENE_CONTRACT}

You are changing a scene that already works. Do NOT rewrite it. Return edits: each one a piece of
text copied exactly from the code and what to put in its place. Change as little as possible, keep
everything the person did not mention exactly as it is, and make each "find" long enough that it
appears once only. Leave params out unless a slider is added, removed or renamed.`;

/** Change a working scene a little: the model returns a few replacements, not the whole code. */
export async function tweakGeneratedScene(req: GeneratedRequest & { previous: NonNullable<GeneratedRequest['previous']> }, deps: EffectDeps): Promise<GeneratedResult> {
  const base = `Change asked for: ${req.prompt}\n\nThe scene now:\n\n${req.previous.glsl}\n\nIts sliders, in uP0..uP3 order: ${JSON.stringify(req.previous.params)}`;
  let complaint = '';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    deps.onAttempt?.(attempt);
    const raw = (extractJson(await deps.ask(SCENE_TWEAK, complaint ? `${base}\n\nYour previous edits were rejected:\n\n${complaint}\n\nSend corrected edits against the scene above, which is unchanged.` : base)) ?? {}) as { notes?: unknown; edits?: unknown; params?: unknown };
    const edited = applyEdits(req.previous.glsl, raw.edits);
    if (!edited.ok) { complaint = edited.error; continue; }
    const checked = deps.check(edited.glsl);
    if (!checked.ok) { complaint = `After your edits the code did not compile:\n${checked.log}`; continue; }
    const params = Array.isArray(raw.params) && raw.params.length ? (raw.params as SceneEffect['params']).slice(0, 4) : req.previous.params;
    return { name: req.previous.name, generator: { glsl: edited.glsl, params }, notes: String(raw.notes ?? ''), attempts: attempt, reviews: 0 };
  }
  throw new Error(`The model could not make that change in three tries, so the scene is as it was. The last complaint was:\n${complaint}`);
}
