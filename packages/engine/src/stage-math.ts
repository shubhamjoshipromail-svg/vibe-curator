/**
 * The arithmetic behind treatments, kept apart from the canvas code so it can
 * be tested without a browser. Ported from the original studio's source-aware
 * processor.
 */
import type { Scene, TreatmentKind } from './scene';

export interface FrameAnalysis {
  luma: Float32Array;
  /** How much each sample changed since the previous frame. */
  difference: Float32Array;
  brightness: number;
  /** 0..1, how much of the frame moved. */
  motion: number;
  /** 0..1, where the light sits from left to right. */
  centroidX: number;
}

/** Analyse one small RGBA frame against the luminance of the one before it. */
export function analyseFrame(pixels: Uint8ClampedArray, previous: Float32Array, width: number, hasPrevious: boolean): FrameAnalysis {
  const n = pixels.length / 4;
  const luma = new Float32Array(n);
  const difference = new Float32Array(n);
  let sum = 0, moved = 0, weightedX = 0;
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    const l = (pixels[p] * 0.2126 + pixels[p + 1] * 0.7152 + pixels[p + 2] * 0.0722) / 255;
    luma[i] = l;
    const d = hasPrevious ? Math.abs(l - previous[i]) : 0;
    difference[i] = d;
    sum += l;
    moved += d;
    weightedX += (i % width) * l;
  }
  return {
    luma,
    difference,
    brightness: sum / n,
    motion: Math.min(1, (moved / n) * 12),
    centroidX: sum > 0.001 && width > 1 ? weightedX / sum / (width - 1) : 0.5,
  };
}

/** How strongly a treatment draws at sample `i`. Below its threshold nothing is drawn. */
export function treatmentSignal(kind: TreatmentKind, luma: Float32Array, trail: Float32Array, i: number, width: number, response: number): number {
  if (kind === 'motion-cells') return trail[i] * response * 7;
  const edge = Math.abs(luma[i + 1] - luma[i - 1]) + Math.abs(luma[i + width] - luma[i - width]);
  if (kind === 'edge-echo') return Math.max(trail[i] * response * 4.5, edge * response * 1.35);
  return Math.max(luma[i] * 0.72, edge * response * 1.8, trail[i] * response * 3);
}

export const SIGNAL_FLOOR: Record<TreatmentKind, number> = { 'motion-cells': 0.045, 'edge-echo': 0.045, 'tracked-grid': 0.11 };

/** True when the picture has to pass through the canvas stage before the renderer. */
export function needsStage(scene: Scene): boolean {
  return scene.source.kind === 'procedural'
    || (scene.treatments ?? []).some((t) => t.enabled)
    || (scene.living ?? []).some((l) => l.enabled);
}
