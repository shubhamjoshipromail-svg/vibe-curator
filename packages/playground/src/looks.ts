import { BUILTIN_EFFECTS, type Scene } from '@vibe-curator/engine';

/**
 * A named starting point. A look sets how the picture is dithered and
 * coloured. A few looks also need one built-in effect (Text mosaic rebuilds
 * the picture from characters); choosing any other look switches that effect
 * off again.
 */
export interface Look { id: string; label: string; help: string; apply(scene: Scene): Scene }

/** Effects that belong to a look rather than being chosen by hand. */
const LOOK_EFFECTS = ['text mosaic', 'neon edges'];

interface Extra { effect?: string; tone?: Scene['tone'] }

function look(id: string, label: string, help: string, dither: Partial<Scene['dither']>, palette: Scene['palette'], extra: Extra = {}): Look {
  return {
    id,
    label,
    help,
    apply: (scene) => {
      const next: Scene = { ...structuredClone(scene), dither: { ...scene.dither, ...dither }, palette: structuredClone(palette) };
      if (extra.tone) next.tone = { ...extra.tone };
      if (extra.effect && !next.effects.some((e) => e.name === extra.effect)) {
        next.effects.push(structuredClone(BUILTIN_EFFECTS.find((e) => e.name === extra.effect)!));
      }
      for (const e of next.effects) if (LOOK_EFFECTS.includes(e.name)) e.enabled = e.name === extra.effect;
      return next;
    },
  };
}

const MOSAIC_COLUMNS = BUILTIN_EFFECTS.find((e) => e.name === 'text mosaic')!.params[0].value;

/** The tone the text look needs. It arrives with the look and leaves with it. */
const TEXT_TONE = { brightness: 0.15, contrast: 0.3 };
export const isLookTone = (tone: Scene['tone']): boolean => tone?.brightness === TEXT_TONE.brightness && tone.contrast === TEXT_TONE.contrast;

export const LOOKS: Look[] = [
  look('bayer-1bit', '1-bit Bayer', 'Black and white in a crisp ordered pattern.', { mode: 'bayer4', grid: 320 }, { kind: 'preset', name: 'mono' }),
  look('blue-mono', 'Blue noise', 'Black and white grain with no visible pattern.', { mode: 'blue-noise', grid: 480 }, { kind: 'preset', name: 'mono' }),
  look('newsprint', 'Newsprint dots', 'Ink dots on paper, like a newspaper photo.', { mode: 'halftone', grid: 640, cell: 6, angle: 45 }, { kind: 'preset', name: 'ink-paper' }),
  look('atkinson', 'Atkinson', 'The soft organic dither of early desktop computers.', { mode: 'atkinson', grid: 320 }, { kind: 'preset', name: 'mono' }),
  look('dusk', 'Dusk, 8 colours', 'Purple to gold in eight colours.', { mode: 'bayer8', grid: 320 }, { kind: 'preset', name: 'dusk8' }),
  look('moss', 'Moss handheld', 'Four greens, like an old handheld console.', { mode: 'bayer4', grid: 240 }, { kind: 'preset', name: 'moss4' }),
  look('auto', 'Own colours', 'Eight colours picked from the picture itself.', { mode: 'blue-noise', grid: 400 }, { kind: 'auto', count: 8 }),
  look('cinematic', 'Cinematic image', 'Fine grain and sixteen of the picture\'s own colours. Best general starting point.', { mode: 'blue-noise', grid: 720, strength: 0.85 }, { kind: 'auto', count: 16 }),
  look('neon', 'Neon glow', 'Bright luminous edges on a dark background.', { mode: 'bayer8', grid: 480 }, { kind: 'custom', colors: ['#05030f', '#2b0a57', '#ff2bd6', '#19e3ff', '#f7ff8a'] }, { effect: 'neon edges' }),
  look('print-colour', 'Printed dots', 'A graphic print made from visible ink-like dots, in colour.', { mode: 'halftone', grid: 720, cell: 7, angle: 30 }, { kind: 'auto', count: 6 }),
  look('text', 'Text mosaic', 'The picture rebuilt from characters.', { mode: 'none', grid: MOSAIC_COLUMNS * 12 }, { kind: 'custom', colors: ['#020403', '#0c4a29', '#169a55', '#2bff88', '#d2ffe6'] }, { effect: 'text mosaic', tone: TEXT_TONE }),
];

/** Which look a scene is wearing right now, or '' when it has been changed by hand since. */
export function lookWorn(scene: Scene): string {
  const now = JSON.stringify(scene);
  return LOOKS.find((l) => JSON.stringify(l.apply(scene)) === now)?.id ?? '';
}
