/**
 * The extension people have installed does not change when this repository does.
 * These tests hand scenes to the released build itself (packages/plugin/extension),
 * so a change here that it could not play fails before anyone sees it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { AMBIENCE_KINDS, BUILTIN_EFFECTS, DEFAULT_AUDIO, DITHER_MODES, HARNESS_PREAMBLE, LIVING_KINDS, PRESET_PALETTE_NAMES, PROCEDURAL_SOURCES, TREATMENT_KINDS, defaultScene, type Scene, type SceneBundle } from '@vibe-curator/engine';
import { GALLERY } from '../src/gallery';
import { LOOKS } from '../src/looks';
import { forNewTab, sendToNewTab } from '../src/newtab';

const RELEASED = resolve('../plugin/extension');
type Reply = { ok: boolean; error?: { code: string; message: string } };
let deliver: (message: unknown) => Promise<Reply>;

beforeAll(async () => {
  let listener: (m: unknown, s: unknown, r: (v: Reply) => void) => unknown = () => {};
  const on = { addListener() {} };
  const done = (result?: unknown) => { const r: Record<string, unknown> = { result }; queueMicrotask(() => (r.onsuccess as () => void)?.()); return r; };
  const objectStore = { put: () => done(), get: () => done(), delete: () => done() };
  Object.assign(globalThis, {
    indexedDB: { open: () => done({ transaction: () => ({ objectStore: () => objectStore }) }) },
    chrome: {
      runtime: { id: 'x', getURL: (p: string) => p, onMessage: on, onInstalled: on, onStartup: on, onMessageExternal: { addListener: (f: typeof listener) => { listener = f; } } },
      storage: { local: { get: async () => ({}), set: async () => {} }, onChanged: on }, permissions: { contains: async () => false, onRemoved: on, onAdded: on },
    },
  });
  createRequire(import.meta.url)(resolve(RELEASED, 'service_worker.js')); // the built file as it is, not passed through the test bundler
  deliver = (message) => new Promise((done) => { listener(message, { origin: 'http://127.0.0.1:5000', url: 'http://127.0.0.1:5000/' }, done); });
});

const pixel = 'data:image/png;base64,AAAA';
const wrap = (scene: Scene): SceneBundle => ({ version: 1, scene, source: scene.source.kind === 'image' ? { kind: 'image', dataUrl: pixel } : { kind: scene.source.kind } } as SceneBundle);
const photo = (change: Partial<Scene> = {}): Scene => ({ ...defaultScene({ kind: 'image', ref: 'x' }), ...change });
const plays = async (name: string, scene: Scene) => expect({ name, result: await sendToNewTab(wrap(scene), async (_id, m) => deliver(m), 'x') }).toEqual({ name, result: { ok: true } });

describe('the released extension', () => {
  it('really refuses what it does not know, so passing the tests below means something', async () => {
    const file = JSON.stringify(wrap(photo({ dither: { ...photo().dither, mode: 'quantum' as never } })));
    expect((await deliver({ v: 1, type: 'scene-file:set', requestId: 'web_12345678', file })).error?.code).toBe('rejected_scene_file');
  });
  it('plays every scene in the gallery', async () => {
    for (const item of GALLERY) await plays(item.name, item.source === 'sample' ? { ...item.scene, source: { kind: 'image', ref: 'x' } } : item.scene);
  });
  it('plays every look, dither mode, palette, treatment, living effect, ambience and built-in effect there is today', async () => {
    for (const look of LOOKS) await plays(look.id, look.apply(photo({ effects: structuredClone(BUILTIN_EFFECTS) })));
    for (const mode of DITHER_MODES) await plays(mode, photo({ dither: { ...photo().dither, mode } }));
    for (const name of PRESET_PALETTE_NAMES) await plays(name, photo({ palette: { kind: 'preset', name } }));
    for (const kind of TREATMENT_KINDS) await plays(kind, photo({ treatments: [{ kind, enabled: true, cellSize: 12, trail: 1, glow: 0.5, density: 1, response: 1, color: '#ffffff', sourceVisibility: 1 }] }));
    for (const kind of LIVING_KINDS) await plays(kind, photo({ living: [{ kind, enabled: true, region: { x: 0, y: 0, width: 1, height: 1 }, intensity: 1, speed: 1 }] }));
    for (const kind of AMBIENCE_KINDS) await plays(kind, photo({ audio: { ...DEFAULT_AUDIO, ambience: { kind, gain: 0.4 } } }));
    for (const ref of PROCEDURAL_SOURCES) await plays(ref, defaultScene({ kind: 'procedural', ref }));
    for (const e of BUILTIN_EFFECTS) await plays(e.name, photo({ effects: [{ ...e, enabled: true }] }));
  });
  it('knows every helper and input a shader may use', () => {
    const player = [resolve(RELEASED, 'newtab.js'), ...readdirSync(resolve(RELEASED, 'assets')).map((f) => resolve(RELEASED, 'assets', f))].map((f) => readFileSync(f, 'utf8')).join('\n');
    const names = [...HARNESS_PREAMBLE.matchAll(/^\s*(?:float|int|vec\d|mat\d)\s+(\w+)\s*\(/gm), ...HARNESS_PREAMBLE.matchAll(/uniform\s+\w+\s+(\w+)/g)].map((m) => m[1]);
    expect(names.length).toBeGreaterThan(8);
    expect(names.filter((n) => !player.includes(n))).toEqual([]);
  });
});

describe('a scene from a newer studio', () => {
  it('is fitted to what the released extension can play', async () => {
    const s = photo({
      dither: { ...photo().dither, mode: 'quantum' as never }, palette: { kind: 'preset', name: 'sunset99' as never },
      treatments: [{ kind: 'later' as never, enabled: true, cellSize: 12, trail: 1, glow: 0.5, density: 1, response: 1, color: '#ffffff', sourceVisibility: 1 }],
      living: [{ kind: 'snow' as never, enabled: true, region: { x: 0, y: 0, width: 1, height: 1 }, intensity: 1, speed: 1 }],
      motion: { kind: 'orbit' as never, amount: 0.02, speed: 1 }, quality: 'ultra' as never, audio: { ...DEFAULT_AUDIO, ambience: { kind: 'birds' as never, gain: 0.4 } },
    });
    await plays('newer', s);
    const out = forNewTab(wrap(s)).scene;
    expect(out.dither.mode).toBe('blue-noise');
    expect(out.motion.kind).toBe('drift');
    expect(out.living).toEqual([]);
  });
  it('is left exactly alone when nothing in it is newer, apart from what is switched off or silent there', () => {
    const s = photo({ effects: [{ name: 'on', glsl: 'x', params: [], intensity: 1, enabled: true }, { name: 'off', glsl: 'y', params: [], intensity: 1, enabled: false }] });
    expect(forNewTab(wrap(s)).scene).toEqual({ ...s, effects: [s.effects[0]] });
  });
});
