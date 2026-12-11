/**
 * Brightness and contrast, applied to the picture before effects and dithering.
 *
 * Dithering here preserves light exactly, so a dark picture dithers dark: a
 * region reflecting 5% light gets 5% lit pixels and its detail thins out. Tone
 * is the control for that. Brightness is a gamma curve, not a gain, so it lifts
 * shadows without clipping highlights and leaves black and white where they are.
 * It is applied first, so contrast works on the picture as already brightened.
 *
 * The source shader in gl/shaders.ts applies the same two steps.
 */
import type { Raster } from './palette';

export interface Tone { brightness: number; contrast: number }

export const NEUTRAL_TONE: Tone = { brightness: 0, contrast: 0 };

/** Contrast slope and brightness exponent for a tone. Shared with the renderer's uniforms. */
export function toneFactors(tone: Tone): { slope: number; gamma: number } {
  return { slope: Math.pow(2, tone.contrast * 1.5), gamma: Math.pow(2, -tone.brightness * 3) };
}

export function isNeutral(tone: Tone | undefined): boolean {
  return !tone || (tone.brightness === 0 && tone.contrast === 0);
}

/** One sRGB channel, 0..1, through the tone curve. */
export function toneChannel(c: number, tone: Tone): number {
  if (isNeutral(tone)) return c;
  const { slope, gamma } = toneFactors(tone);
  const lifted = Math.pow(Math.min(1, Math.max(0, c)), gamma);
  return Math.min(1, Math.max(0, (lifted - 0.5) * slope + 0.5));
}

/** Composite a raster on black, then tone it. Output is opaque. */
export function applyToneToRaster(src: Raster, tone: Tone | undefined): Raster {
  const t = tone ?? NEUTRAL_TONE;
  const lut = Float32Array.from({ length: 256 }, (_, v) => toneChannel(v / 255, t) * 255);
  const out = new Uint8ClampedArray(src.data.length);
  for (let i = 0; i < src.data.length; i += 4) {
    const a = src.data[i + 3];
    for (let c = 0; c < 3; c++) {
      out[i + c] = a === 255 ? Math.round(lut[src.data[i + c]]) : Math.round(toneChannel((src.data[i + c] / 255) * (a / 255), t) * 255);
    }
    out[i + 3] = 255;
  }
  return { width: src.width, height: src.height, data: out };
}
