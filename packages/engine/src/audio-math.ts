import type { AmbienceKind } from './scene';

export const AMBIENCE_KINDS: AmbienceKind[] = ['none', 'rain', 'wind', 'fire', 'room', 'water'];

export interface AudioLevels { energy: number; bands: number[] }

/**
 * Fold an analyser's byte spectrum into eight bands, low to high, each 0..1,
 * plus an overall level. Bands widen as they rise, roughly how ears hear.
 */
export function bandsFromSpectrum(spectrum: Uint8Array): AudioLevels {
  const bands: number[] = [];
  const n = spectrum.length;
  let start = 0, total = 0;
  for (let b = 0; b < 8; b++) {
    const end = b === 7 ? n : Math.max(start + 1, Math.round(n * Math.pow(2, b - 7) * 0.9));
    let sum = 0;
    for (let i = start; i < end; i++) sum += spectrum[i];
    const level = sum / (Math.max(1, end - start) * 255);
    bands.push(level);
    total += level;
    start = end;
  }
  return { energy: total / 8, bands };
}
