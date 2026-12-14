import { describe, expect, it } from 'vitest';
import { defaultScene, validateScene, type SceneBundle } from '@vibe-curator/engine';
import { autoTags, filterProjects, shelfOf, uniqueName, type Project } from '../src/library';
import { GALLERY } from '../src/gallery';
import { LOOKS } from '../src/looks';

const bundle = (over: Partial<SceneBundle> = {}): SceneBundle => ({ version: 1, scene: defaultScene({ kind: 'image', ref: 'a.png' }), source: { kind: 'image', dataUrl: 'data:image/png;base64,AA==' }, ...over });
const project = (name: string, b: SceneBundle, extra: Partial<Project> = {}): Project => ({ id: name, name, tags: autoTags(b), createdAt: 1, updatedAt: 1, thumb: '', bundle: b, ...extra });

it('tags a project by what it contains, without being asked', () => {
  expect(autoTags(bundle())).toEqual(['picture', 'bayer4']);
  const s = defaultScene({ kind: 'procedural', ref: 'living-koi' });
  s.treatments = [{ kind: 'edge-echo', enabled: true, cellSize: 12, trail: 0.8, glow: 0.7, density: 0.7, response: 1, color: '#ffffff', sourceVisibility: 0.8 }];
  s.audio = { ambience: { kind: 'rain', gain: 0.4 }, music: { gain: 0.6 }, master: { gain: 0.8 } };
  s.effects = [{ name: 'x', glsl: 'vec4 effect(vec2 uv, vec4 src){return src;}', params: [], intensity: 1, enabled: true }];
  expect(autoTags({ version: 1, scene: s, source: { kind: 'procedural' }, music: { name: 'm.mp3', dataUrl: 'data:audio/mpeg;base64,AA==' } }))
    .toEqual(['living scene', 'bayer4', 'treatment', 'effects', 'sound', 'music']);
});

it('puts each project on exactly one shelf', () => {
  expect(shelfOf(bundle())).toBe('Pictures');
  expect(shelfOf(bundle({ source: { kind: 'video', dataUrl: 'data:video/mp4;base64,AA==' } }))).toBe('Clips');
  expect(shelfOf(bundle({ scene: defaultScene({ kind: 'procedural', ref: 'living-koi' }), source: { kind: 'procedural' } }))).toBe('Living scenes');
});

it('finds projects by name, tag and folder', () => {
  const list = [project('Koi at night', bundle()), project('Harbour', bundle(), { folder: 'Work', tags: ['picture', 'rain'] }), project('Clouds', bundle(), { folder: 'Work' })];
  expect(filterProjects(list, { query: 'koi' }).map((p) => p.name)).toEqual(['Koi at night']);
  expect(filterProjects(list, { query: 'RAIN' }).map((p) => p.name)).toEqual(['Harbour']);
  expect(filterProjects(list, { folder: 'Work' }).map((p) => p.name)).toEqual(['Harbour', 'Clouds']);
  expect(filterProjects(list, { folder: 'Work', query: 'cloud' }).map((p) => p.name)).toEqual(['Clouds']);
  expect(filterProjects(list, {})).toHaveLength(3);
});

it('sorts the newest edit first', () => {
  const list = [project('old', bundle(), { updatedAt: 1 }), project('new', bundle(), { updatedAt: 9 })];
  expect(filterProjects(list, {}).map((p) => p.name)).toEqual(['new', 'old']);
});

it('names a copy so it does not collide', () => {
  expect(uniqueName('Koi', ['Harbour'])).toBe('Koi');
  expect(uniqueName('Koi', ['Koi'])).toBe('Koi 2');
  expect(uniqueName('Koi', ['Koi', 'Koi 2'])).toBe('Koi 3');
});

it('ships gallery scenes that are all valid and need no download except the sample', () => {
  expect(GALLERY.length).toBeGreaterThanOrEqual(8);
  for (const g of GALLERY) {
    const r = validateScene(g.scene);
    expect(r.ok ? [] : r.errors, g.name).toEqual([]);
    expect(['procedural', 'sample']).toContain(g.source);
    expect(g.description.length).toBeGreaterThan(10);
  }
  expect(new Set(GALLERY.map((g) => g.id)).size).toBe(GALLERY.length);
});

it('has the original starting looks, and a look can switch on the effect it needs', () => {
  const ids = LOOKS.map((l) => l.id);
  for (const id of ['cinematic', 'neon', 'print-colour', 'text']) expect(ids).toContain(id);
  const base = defaultScene({ kind: 'image', ref: 'a.png' });
  const text = LOOKS.find((l) => l.id === 'text')!.apply(base);
  const mosaic = text.effects.find((e) => e.name === 'text mosaic')!;
  expect(mosaic.enabled).toBe(true);
  expect(text.dither.grid).toBe(mosaic.params[0].value * 12); // two pixels to each dot of a character
  const back = LOOKS.find((l) => l.id === 'bayer-1bit')!.apply(text);
  expect(back.effects.find((e) => e.name === 'text mosaic')!.enabled).toBe(false);
  expect(validateScene(text).ok).toBe(true);
});

describe('generated scenes in the library', () => {
  const bundle = { version: 1 as const, scene: { ...defaultScene({ kind: 'generated', ref: 'pond' }), generator: { glsl: 'vec4 scene(vec2 uv){ return vec4(1.0); }', params: [] } }, source: { kind: 'generated' as const } };
  it('sit with the living scenes and are tagged as made by code', () => {
    expect(shelfOf(bundle)).toBe('Living scenes');
    expect(autoTags(bundle)).toContain('generated scene');
  });
});

it('shows the sentence a model-written gallery scene was made from', () => {
  const described = GALLERY.filter((g) => g.prompt);
  expect(described.length).toBeGreaterThanOrEqual(8);
  expect(GALLERY.find((g) => g.id === 'balloons')?.prompt).toBe('A hot air balloon festival at sunrise over rolling hills');
  expect(GALLERY.find((g) => g.id === 'koi-pond')?.prompt).toBeUndefined();
  // What people asked for comes first: scenes drawn from a description lead the gallery.
  expect(GALLERY.slice(0, 16).every((g) => g.scene.source.kind === 'generated')).toBe(true);
});
