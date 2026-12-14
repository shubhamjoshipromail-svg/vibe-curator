/**
 * The gallery: finished scenes to open and remix, in the spirit of the
 * original studio's Market. Each one is a document, not a flattened video:
 * opening it gives you every control, and it becomes yours only when you save.
 *
 * They are built from the three built-in animated sources and the bundled
 * sample photo, so the gallery works offline with nothing to download.
 */
import { BUILTIN_EFFECTS, DEFAULT_FEEL, defaultScene, type Scene, type SceneEffect, type Treatment } from '@vibe-curator/engine';
import { LOOKS } from './looks';
import * as coded_ from './generated';
import type { GeneratedScene } from './generated';

export interface GalleryItem {
  id: string;
  name: string;
  description: string;
  /** 'procedural' scenes paint themselves; 'sample' uses the bundled photo. */
  source: 'procedural' | 'sample';
  scene: Scene;
  /** The sentence a model drew this from, when one did. */
  prompt?: string;
}

const lookOf = (id: string, scene: Scene) => LOOKS.find((l) => l.id === id)!.apply(scene);
const builtin = (name: string, intensity = 1): SceneEffect => ({ ...structuredClone(BUILTIN_EFFECTS.find((e) => e.name === name)!), enabled: true, intensity });
const treatment = (kind: Treatment['kind'], color: string, over: Partial<Treatment> = {}): Treatment =>
  ({ kind, enabled: true, cellSize: 12, trail: 0.8, glow: 0.75, density: 0.72, response: 1.1, color, sourceVisibility: 0.82, ...over });
const sound = (kind: NonNullable<Scene['audio']>['ambience']['kind']): Scene['audio'] => ({ ambience: { kind, gain: 0.4 }, music: { gain: 0.65 }, master: { gain: 0.8 } });

function make(id: string, name: string, description: string, source: Scene['source'], look: string, edit: (s: Scene) => void): GalleryItem {
  const scene = lookOf(look, defaultScene(source));
  edit(scene);
  return { id, name, description, source: source.kind === 'image' ? 'sample' : 'procedural', scene };
}

const koi: Scene['source'] = { kind: 'procedural', ref: 'living-koi' };
const cloud: Scene['source'] = { kind: 'procedural', ref: 'drifting-cloud' };
const flower: Scene['source'] = { kind: 'procedural', ref: 'blooming-flower' };
/** A scene drawn entirely by code: the look is applied on top, like any other. */
function coded(id: string, description: string, g: GeneratedScene, look: string, edit: (s: Scene) => void = () => {}): GalleryItem {
  const scene = lookOf(look, { ...defaultScene({ kind: 'generated', ref: id }), generator: { glsl: g.glsl, params: structuredClone(g.params) } });
  edit(scene);
  return { id, name: g.name, description, source: 'procedural', scene, ...(g.prompt ? { prompt: g.prompt } : {}) };
}

const photo: Scene['source'] = { kind: 'image', ref: 'sample.jpg' };
const EMBERS = BUILTIN_EFFECTS.find((e) => /ember/.test(e.name))?.name;
const CAUSTICS = BUILTIN_EFFECTS.find((e) => /caustic/.test(e.name))?.name;

export const GALLERY: GalleryItem[] = [
  // Written by a model from one sentence each, unedited: the proof of what a description gets you.
  coded('balloons', "Hot air balloons rising over rolling hills at sunrise.", coded_.balloons, 'cinematic', (s) => { s.audio = sound('wind'); }),
  coded('fireflies', "Fireflies over a pond at night, reeds and a full moon.", coded_.fireflies, 'cinematic', (s) => { s.audio = sound('water'); }),
  coded('windmill', "A windmill turning over a field of swaying wheat.", coded_.windmill, 'cinematic', (s) => { s.audio = sound('wind'); }),
  coded('orbit', "A space station over the Earth as the sun comes up over its edge.", coded_.orbit, 'cinematic', (s) => { s.audio = sound('room'); }),
  coded('galleon', "An old sailing ship on heavy seas under a stormy sky.", coded_.galleon, 'cinematic', (s) => { s.audio = sound('rain'); }),
  coded('cat', "A cat asleep on a windowsill while it rains on the city outside.", coded_.cat, 'cinematic', (s) => { s.audio = sound('rain'); }),
  coded('viaduct', "A steam train crossing a stone viaduct in the mountains.", coded_.viaduct, 'cinematic', (s) => { s.audio = sound('wind'); }),
  coded('desert-road', "A road through the desert at dusk, a storm far off on the horizon.", coded_.desertRoad, 'cinematic', (s) => { s.audio = sound('wind'); }),
  coded('koi-pond', 'Koi seen from above, bending as they swim under lily pads. Drawn live by code.', coded_.koi, 'cinematic', (s) => { s.audio = sound('water'); }),
  coded('night-garden', 'Flowers that open ring by ring, rest, and fold again.', coded_.flower, 'cinematic', (s) => { s.audio = sound('room'); }),
  coded('deep-drift', 'Jellyfish pulsing upward through deep water, trailing their tentacles.', coded_.jellyfish, 'cinematic', (s) => { s.audio = sound('water'); }),
  coded('rain-city', 'A city at night in the rain, mirrored in the wet street.', coded_.city, 'cinematic', (s) => { s.audio = sound('rain'); }),
  coded('aurora-lake', 'Northern lights over mountains and a still lake.', coded_.aurora, 'cinematic', (s) => { s.audio = sound('wind'); }),
  coded('campfire', 'A campfire under the stars, with sparks and the sound of the fire.', coded_.campfire, 'cinematic', (s) => { s.audio = sound('fire'); }),
  coded('sunset-swell', 'A striped sun setting over the sea in eight dusk colours.', coded_.sunset, 'dusk', (s) => { s.audio = sound('water'); }),
  coded('lantern-river', 'Paper lanterns rising over a river at night.', coded_.lanterns, 'cinematic', (s) => { s.audio = sound('wind'); }),
  make('koi-dusk', 'Koi pond at dusk', 'Two koi circling in eight dusk colours, with water sound.', koi, 'dusk', (s) => {
    s.audio = sound('water');
    s.feel = { ...DEFAULT_FEEL, glow: 0.5 };
    if (CAUSTICS) s.effects.push(builtin(CAUSTICS, 0.5));
  }),
  make('cloud-terminal', 'Cloud terminal', 'Drifting clouds rebuilt from green characters, with wind.', cloud, 'text', (s) => { s.audio = sound('wind'); }),
  make('bloom-press', 'Bloom press', 'A flower opening in newsprint dots on paper.', flower, 'newsprint', (s) => {
    s.dither.animate = 0.15;
    s.audio = sound('room');
  }),
  make('signal-koi', 'Signal koi', 'Koi traced in neon, leaving cells of light where they move.', koi, 'neon', (s) => {
    s.treatments = [treatment('motion-cells', '#19e3ff', { trail: 1.4, cellSize: 14 })];
    s.effects.push({ ...builtin('sound pulse', 0.8) });
    s.audio = sound('water');
  }),
  make('tracked-garden', 'Tracked garden', 'A field of pluses and squares that follows the flower.', flower, 'auto', (s) => {
    s.treatments = [treatment('tracked-grid', '#ffd36b', { cellSize: 10, density: 0.85, sourceVisibility: 0.35 })];
    s.dither.grid = 560;
  }),
  make('echo-sky', 'Echo sky', 'Cloud edges echoed in moss green, like an old handheld.', cloud, 'moss', (s) => {
    s.treatments = [treatment('edge-echo', '#c8ffb0', { trail: 1.8, response: 1.6, sourceVisibility: 0.6 })];
    s.dither.grid = 320;
    s.audio = sound('wind');
  }),
  make('night-fish', 'Night fish in the rain', 'The sample photo in 1-bit Atkinson, with rain falling across it.', photo, 'atkinson', (s) => {
    s.tone = { brightness: 0.6, contrast: 0.2 };
    s.living = [{ kind: 'rain', enabled: true, region: { x: 0, y: 0, width: 1, height: 1 }, intensity: 0.7, speed: 1.2, color: '#ffffff' }];
    s.audio = sound('rain');
  }),
  make('ember-fish', 'Ember fish', 'The sample photo in four ember colours, flowing, by a fire.', photo, 'cinematic', (s) => {
    s.palette = { kind: 'preset', name: 'ember4' };
    s.dither = { ...s.dither, mode: 'bayer8', grid: 360, strength: 1 };
    s.tone = { brightness: 0.3, contrast: 0.1 };
    s.motion = { kind: 'flow', amount: 0.03, speed: 1.2 };
    if (EMBERS) s.effects.push(builtin(EMBERS, 0.7));
    s.audio = sound('fire');
  }),
];
