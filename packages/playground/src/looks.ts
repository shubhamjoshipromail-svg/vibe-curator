import type { Scene } from '@vibe-curator/engine';

/** A named starting point. A look sets how the picture is dithered and coloured, nothing else. */
export interface Look { id: string; label: string; apply(scene: Scene): Scene }

function look(id: string, label: string, dither: Partial<Scene['dither']>, palette: Scene['palette']): Look {
  return {
    id,
    label,
    apply: (scene) => ({
      ...structuredClone(scene),
      dither: { ...scene.dither, ...dither },
      palette: structuredClone(palette),
    }),
  };
}

export const LOOKS: Look[] = [
  look('bayer-1bit', '1-bit Bayer', { mode: 'bayer4', grid: 320 }, { kind: 'preset', name: 'mono' }),
  look('blue-mono', 'Blue noise', { mode: 'blue-noise', grid: 480 }, { kind: 'preset', name: 'mono' }),
  look('newsprint', 'Newsprint dots', { mode: 'halftone', grid: 640, cell: 6, angle: 45 }, { kind: 'preset', name: 'ink-paper' }),
  look('atkinson', 'Atkinson', { mode: 'atkinson', grid: 320 }, { kind: 'preset', name: 'mono' }),
  look('dusk', 'Dusk, 8 colours', { mode: 'bayer8', grid: 320 }, { kind: 'preset', name: 'dusk8' }),
  look('moss', 'Moss handheld', { mode: 'bayer4', grid: 240 }, { kind: 'preset', name: 'moss4' }),
  look('auto', 'Own colours', { mode: 'blue-noise', grid: 400 }, { kind: 'auto', count: 8 }),
];
