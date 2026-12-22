import { hexToRgb, rgbToHex, rgbToOklab, type RGB } from './color';
import type { ScenePalette } from './scene';

/** RGBA pixels, rows top to bottom. */
export interface Raster { width: number; height: number; data: Uint8ClampedArray }

export const PRESET_PALETTES: Record<string, string[]> = {
  'mono': ['#000000', '#ffffff'],
  'ink-paper': ['#1b1a17', '#f2ead8'],
  'greys4': ['#000000', '#555555', '#aaaaaa', '#ffffff'],
  'moss4': ['#0f2a1d', '#2f5d3a', '#7fa650', '#d7e8a0'],
  'ember4': ['#1a0f1f', '#7a1f3d', '#e2622b', '#ffd9a0'],
  'dusk8': ['#0d0b1e', '#2a1f4e', '#5a2d82', '#b0408c', '#f26a5b', '#f9b26a', '#fde9b8', '#ffffff'],
};

const MAX_SAMPLES = 16384;

function distance2(a: RGB, b: RGB): number {
  const la = rgbToOklab(a), lb = rgbToOklab(b);
  return (la[0] - lb[0]) ** 2 + (la[1] - lb[1]) ** 2 + (la[2] - lb[2]) ** 2;
}

/** Weighted towards hue: a red band on a grey sky matters more than another grey. */
function apart(a: RGB, b: RGB): number {
  const la = (a[0] + a[1] + a[2]) / 3, lb = (b[0] + b[1] + b[2]) / 3;
  let hue = 0;
  for (let c = 0; c < 3; c++) hue += ((a[c] - la) - (b[c] - lb)) ** 2;
  return hue;
}

/**
 * Give small bright areas a colour of their own. Median cut shares colours out
 * by area, so a lighthouse's red bands average into the sky. Up to a quarter of
 * the palette goes to such accents, each taking the place of one of the two
 * colours that are most alike.
 */
function keepAccents(palette: RGB[], pixels: RGB[]): RGB[] {
  const out = palette.slice();
  const FAR = 28 ** 2, NEAR = 20 ** 2, ENOUGH = Math.max(2, pixels.length * 0.003);
  const taken: RGB[] = [];
  for (let n = Math.floor(palette.length / 4); n > 0; n--) {
    const lost = pixels.map((p) => ({ p, d: Math.min(...out.map((c) => apart(p, c))) })).filter((x) => x.d > FAR).sort((a, b) => b.d - a.d);
    // The furthest pixel that enough others resemble; a few strays are not an accent.
    let group: RGB[] = [];
    for (let i = 0; i < Math.min(lost.length, 400); i += Math.max(1, Math.floor(Math.min(lost.length, 400) / 24))) {
      group = lost.filter((x) => apart(x.p, lost[i].p) < NEAR && distance2(x.p, lost[i].p) < 60 ** 2).map((x) => x.p);
      if (group.length >= ENOUGH) break;
      group = [];
    }
    if (!group.length) break;
    let drop = -1, best = Infinity;
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
      if (taken.includes(out[i]) || taken.includes(out[j])) continue;
      const d = distance2(out[i], out[j]);
      if (d < best) { best = d; drop = j; }
    }
    if (drop < 0) break;
    const accent = [0, 1, 2].map((c) => Math.round(group.reduce((s, p) => s + p[c], 0) / group.length)) as RGB;
    out.splice(drop, 1, accent);
    taken.push(accent);
  }
  return out;
}

/** Median cut over a bounded sample of the pixels, then room for accents. */
export function extractPalette(src: Raster, count: number): RGB[] {
  const total = src.width * src.height;
  const stride = Math.max(1, Math.ceil(total / MAX_SAMPLES));
  const pixels: RGB[] = [];
  for (let i = 0; i < total; i += stride) {
    const o = i * 4;
    // Composite on black, as the renderer does, so the palette describes what is shown.
    const a = src.data[o + 3] / 255;
    pixels.push([Math.round(src.data[o] * a), Math.round(src.data[o + 1] * a), Math.round(src.data[o + 2] * a)]);
  }

  const range = (box: RGB[]) => {
    let widest = 0, channel = 0;
    for (let c = 0; c < 3; c++) {
      let lo = 255, hi = 0;
      for (const p of box) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; }
      if (hi - lo > widest) { widest = hi - lo; channel = c; }
    }
    return { widest, channel };
  };

  const boxes: RGB[][] = pixels.length ? [pixels] : [];
  while (boxes.length && boxes.length < count) {
    let pick = -1, pickRange = { widest: 0, channel: 0 };
    boxes.forEach((box, i) => {
      const r = range(box);
      if (r.widest > pickRange.widest) { pick = i; pickRange = r; }
    });
    if (pick < 0) break; // every box is a single colour
    const box = boxes[pick];
    const c = pickRange.channel;
    box.sort((a, b) => a[c] - b[c]);
    // Split between two different values so neither half is empty of range.
    let mid = box.length >> 1;
    while (mid > 1 && box[mid][c] === box[mid - 1][c] && box[mid][c] !== box[0][c]) mid--;
    if (box[mid][c] === box[0][c]) { mid = box.findIndex((p) => p[c] !== box[0][c]); }
    boxes.splice(pick, 1, box.slice(0, mid), box.slice(mid));
  }

  const seen = new Set<string>();
  const out: RGB[] = [];
  for (const box of boxes) {
    const mean: RGB = [0, 0, 0];
    for (const p of box) { mean[0] += p[0]; mean[1] += p[1]; mean[2] += p[2]; }
    const rgb: RGB = [Math.round(mean[0] / box.length), Math.round(mean[1] / box.length), Math.round(mean[2] / box.length)];
    const hex = rgbToHex(rgb);
    if (!seen.has(hex)) { seen.add(hex); out.push(rgb); }
  }

  const BLACK: RGB = [0, 0, 0], WHITE: RGB = [255, 255, 255];
  if (out.length === 0) return [BLACK, WHITE];
  if (out.length === 1) out.push(distance2(out[0], BLACK) >= distance2(out[0], WHITE) ? BLACK : WHITE);
  return out.length >= 6 ? keepAccents(out, pixels) : out;
}

export function resolvePalette(p: ScenePalette, source?: Raster): RGB[] {
  if (p.kind === 'custom') return p.colors.map(hexToRgb);
  if (p.kind === 'auto') return source ? extractPalette(source, p.count) : PRESET_PALETTES['mono'].map(hexToRgb);
  return (PRESET_PALETTES[p.name] ?? PRESET_PALETTES['mono']).map(hexToRgb);
}

/** The palette as the 8-step dark-to-light ramp that shader effects read through palette(). */
export function rampOf8(palette: RGB[]): RGB[] {
  const sorted = [...palette].sort((a, b) => rgbToOklab(a)[0] - rgbToOklab(b)[0]);
  return Array.from({ length: 8 }, (_, i) => sorted[Math.round((i * (sorted.length - 1)) / 7)]);
}
