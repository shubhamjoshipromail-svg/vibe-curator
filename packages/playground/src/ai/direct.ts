/**
 * The scene director: a model that can see looks at the picture and decides
 * where rain, flame sway and light flicker belong, and which ambience suits
 * it. It only chooses from effects the engine already has; it writes no code.
 */
import { AMBIENCE_KINDS, DEFAULT_AUDIO, LIVING_KINDS, type LivingEffect, type Scene } from '@vibe-curator/engine';

export const DIRECTOR_SYSTEM = [
  'You are the scene director for a subtle living-background app.',
  'Inspect the image and the user intention. Select only visible, appropriate regions for the trusted effects.',
  'Regions are rectangles in normalized image coordinates: x and y are the top-left corner, measured from the top-left of the image, each 0 to 1.',
  'rain belongs only in visibly exterior or open-sky regions. Exclude sheltered interiors and people.',
  'fire sways the picture\'s own flame, so its region must sit tightly on a visible flame, candle or fire. light-flicker must be centred on a visible lamp, flame or other luminous source.',
  'Prefer one to three effects. Protect faces, bodies, text and focal objects. Never invent a target that is not visible. An empty list is a good answer for a picture with nothing to animate.',
  'intensity is 0 to 1. speed is 0 to 4, where 1 is natural. color is #rrggbb.',
  `ambience is one of: ${AMBIENCE_KINDS.join(', ')}. Choose the bed of sound the scene implies, or none.`,
  'Do not make dark imagery feel happy. Match the emotional valence you actually see.',
  'rationale is one short sentence saying what you saw and chose.',
].join(' ');

export const DIRECTOR_SCHEMA = {
  type: 'object',
  properties: {
    rationale: { type: 'string' },
    ambience: { type: 'string', enum: AMBIENCE_KINDS },
    effects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: { type: 'string', enum: LIVING_KINDS },
          x: { type: 'number' }, y: { type: 'number' }, width: { type: 'number' }, height: { type: 'number' },
          intensity: { type: 'number' }, speed: { type: 'number' }, color: { type: 'string' },
        },
        required: ['kind', 'x', 'y', 'width', 'height', 'intensity', 'speed', 'color'],
        additionalProperties: false,
      },
    },
  },
  required: ['rationale', 'ambience', 'effects'],
  additionalProperties: false,
};

export interface Plan { rationale: string; ambience: string; effects: Array<Record<string, unknown>> }

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** Turn the director's plan into a scene patch, keeping only what a scene allows. */
export function planToPatch(plan: Plan, scene: Scene): Pick<Scene, 'living' | 'audio'> {
  const living: LivingEffect[] = (Array.isArray(plan.effects) ? plan.effects : [])
    .filter((e) => (LIVING_KINDS as string[]).includes(String(e.kind)))
    .slice(0, 8)
    .map((e) => {
      const x = clamp(e.x, 0, 0.98, 0), y = clamp(e.y, 0, 0.98, 0);
      const effect: LivingEffect = {
        kind: e.kind as LivingEffect['kind'],
        enabled: true,
        region: { x, y, width: Number(clamp(e.width, 0.02, 1 - x, 0.2).toFixed(4)), height: Number(clamp(e.height, 0.02, 1 - y, 0.2).toFixed(4)) },
        intensity: clamp(e.intensity, 0, 1, 0.6),
        speed: clamp(e.speed, 0, 4, 1),
      };
      if (typeof e.color === 'string' && /^#[0-9a-f]{6}$/i.test(e.color)) effect.color = e.color;
      return effect;
    });
  const audio = structuredClone(scene.audio ?? DEFAULT_AUDIO);
  if ((AMBIENCE_KINDS as string[]).includes(plan.ambience)) audio.ambience.kind = plan.ambience as typeof audio.ambience.kind;
  return { living, audio };
}
