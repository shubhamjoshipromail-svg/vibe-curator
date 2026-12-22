/**
 * Dithering keeps a picture's light exactly, so in a few fixed colours a dark
 * photo comes out as a few lonely dots. When such a look goes on, the picture's
 * own light is measured and a dark one is lifted, most in two colours. It is ordinary tone, shown
 * under Tone, and anyone can change it.
 */
import type { Raster, Scene } from '@vibe-curator/engine';

type Tone = NonNullable<Scene['tone']>;
const plain = (t: Scene['tone']) => !t || (t.brightness === 0 && t.contrast === 0);

export function needsLight(scene: Scene): boolean {
  return scene.palette.kind === 'preset' && plain(scene.tone);
}

/** The same picture with nothing on it, small, in plain greys: what the light is measured from. */
export function probeScene(scene: Scene): Scene {
  return { ...structuredClone(scene), effects: scene.effects.map((e) => ({ ...e, enabled: false })), tone: { brightness: 0, contrast: 0 },
    dither: { ...scene.dither, mode: 'bayer8', grid: 96, strength: 1 }, palette: { kind: 'preset', name: 'greys4' } };
}

/** Average light, 0 to 1, as the eye's screen sends it out (linear, not the stored numbers). */
export function meanLight(raster: Raster): number {
  const linear = (v: number) => ((v / 255) <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  let sum = 0;
  const n = raster.width * raster.height;
  for (let i = 0; i < n; i++) sum += 0.2126 * linear(raster.data[i * 4]) + 0.7152 * linear(raster.data[i * 4 + 1]) + 0.0722 * linear(raster.data[i * 4 + 2]);
  return n ? sum / n : 0;
}

/** The light a dark picture is raised towards. More colours can show the dark by themselves. */
const enough = (colours: number) => (colours <= 2 ? 0.24 : 0.13);

/** The tone that brings a picture of this much light up to a readable amount, or null when it has enough. */
export function liftFor(light: number, colours: number): Tone | null {
  const ENOUGH = enough(colours);
  if (light >= ENOUGH) return null;
  // Brightness is a power curve, so the exponent that maps this light to enough is a ratio of logs.
  const gamma = Math.log(ENOUGH) / Math.log(Math.max(light, 0.002));
  return { brightness: Math.min(0.6, Math.round((-Math.log2(gamma) / 3) * 100) / 100), contrast: colours <= 2 ? 0.15 : 0.1 };
}
