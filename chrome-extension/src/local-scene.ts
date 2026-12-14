/**
 * Scene files on the New Tab page.
 *
 * A scene file (.vibe.json) is made by the Vibe Curator playground or agent
 * plugin on the user's own machine. The user picks or drops one here and the
 * New Tab plays it. It is kept in this browser's own storage for this
 * extension and is never sent anywhere. This is separate from the website
 * handoff in core.ts, which stays as strict as it was.
 */
import { validateScene, type Scene } from '../../packages/engine/src/scene';
import { guardEffectSource } from '../../packages/engine/src/gl/harness';

export interface SceneFile {
  version: 1;
  scene: Scene;
  /** A built-in animated scene paints itself and carries no picture. */
  source: { kind: 'image' | 'video'; dataUrl: string } | { kind: 'procedural' } | { kind: 'generated' };
}

/** About 48 MB of text: room for a short clip, small enough to store and reopen quickly. */
export const MAX_SCENE_FILE_CHARS = 48_000_000;

const NOT_A_SCENE = 'That is not a Vibe Curator scene file. Save one from the playground with "Save scene file".';
// Raster pictures and plain video only. SVG is left out because it can carry scripts.
const MEDIA = /^data:(image\/(png|jpeg|webp|gif|avif)|video\/(mp4|webm));base64,[A-Za-z0-9+/]+=*$/;

export type SceneFileResult = { ok: true; bundle: SceneFile } | { ok: false; error: string };

export function checkSceneFile(text: string): SceneFileResult {
  if (text.length > MAX_SCENE_FILE_CHARS) return { ok: false, error: 'That scene file is too large to keep. Use a shorter clip or a smaller picture.' };
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return { ok: false, error: NOT_A_SCENE }; }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return { ok: false, error: NOT_A_SCENE };
  const file = parsed as Record<string, unknown>;
  const source = file.source as Record<string, unknown> | undefined;
  if (file.version !== 1 || typeof source !== 'object' || source === null) return { ok: false, error: NOT_A_SCENE };
  const scene = validateScene(file.scene);
  if (!scene.ok) return { ok: false, error: `The scene in this file has problems: ${scene.errors.join('; ')}` };
  // Code in a scene is checked here as well as when it is compiled, so a file that could hang the GPU is never kept.
  const unsafe = [
    ...(scene.scene.generator ? guardEffectSource(scene.scene.generator.glsl, 'scene').errors : []),
    ...scene.scene.effects.flatMap((e) => guardEffectSource(e.glsl).errors),
  ];
  if (unsafe.length) return { ok: false, error: `The scene in this file has problems: ${unsafe.join('; ')}` };
  const mismatch = { ok: false as const, error: 'The picture inside that scene file is not a kind this page can show.' };
  // Sound is left out on purpose: a new tab should be silent, and music can be large.
  // Built-in and code-drawn scenes carry no picture. Code in a scene is a guarded shader, never script.
  if (source.kind === 'procedural' || source.kind === 'generated') {
    return scene.scene.source.kind === source.kind ? { ok: true, bundle: { version: 1, scene: scene.scene, source: { kind: source.kind } } } : mismatch;
  }
  if ((source.kind !== 'image' && source.kind !== 'video') || scene.scene.source.kind !== source.kind
    || typeof source.dataUrl !== 'string' || !MEDIA.test(source.dataUrl) || !source.dataUrl.startsWith(`data:${source.kind}/`)) {
    return mismatch;
  }
  return { ok: true, bundle: { version: 1, scene: scene.scene, source: { kind: source.kind, dataUrl: source.dataUrl } } };
}

// --- storage: one scene, in this extension's IndexedDB -----------------------

const DB = 'vibe-curator-local';
const STORE = 'scene';

function store(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onsuccess = () => resolve(open.result.transaction(STORE, mode).objectStore(STORE));
    open.onerror = () => reject(open.error ?? new Error('Storage is not available.'));
  });
}

function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Storage failed.'));
  });
}

export async function readSceneFile(): Promise<SceneFile | undefined> {
  const text = await settle((await store('readonly')).get('current') as IDBRequest<string | undefined>);
  if (typeof text !== 'string') return undefined;
  const checked = checkSceneFile(text); // stored data is checked again on the way out
  return checked.ok ? checked.bundle : undefined;
}

export async function saveSceneFile(bundle: SceneFile): Promise<void> {
  await settle((await store('readwrite')).put(JSON.stringify(bundle), 'current'));
}

export async function clearSceneFile(): Promise<void> {
  await settle((await store('readwrite')).delete('current'));
}
