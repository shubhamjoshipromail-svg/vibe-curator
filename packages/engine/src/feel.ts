/**
 * The six feel controls, turned into numbers the renderer uses.
 * Carried over from the original studio: people steer by feeling, not by
 * "lowpass 4200 Hz". A scene with no `feel` is left exactly as it is.
 */
import type { Feel, Scene } from './scene';

export interface Grade {
  on: boolean;
  /** -1 cool .. 1 warm. */
  warmth: number;
  /** 0..1 darkening toward the corners. */
  vignette: number;
  /** 0..1 lift of the brightest areas. */
  glow: number;
  /** 0..1 wash toward a soft grey. */
  haze: number;
}

export function gradeFactors(feel: Feel | undefined): Grade {
  if (!feel) return { on: false, warmth: 0, vignette: 0, glow: 0, haze: 0 };
  return { on: true, warmth: (feel.mood - 0.5) * 2, vignette: feel.depth, glow: feel.glow, haze: feel.atmosphere };
}

/** The scene's motion with the Motion control applied: 0 stills it, 0.5 leaves it, 1 doubles it. */
export function effectiveMotion(scene: Scene): Scene['motion'] {
  if (!scene.feel) return scene.motion;
  return { ...scene.motion, amount: Math.min(0.2, scene.motion.amount * scene.feel.motion * 2) };
}

/** What every effect's intensity is multiplied by. 0.6 leaves effects as authored. */
export function effectScale(feel: Feel | undefined): number {
  return feel ? Math.min(1.5, feel.intensity / 0.6) : 1;
}
