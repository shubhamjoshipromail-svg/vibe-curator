/**
 * The library: projects saved in this browser.
 *
 * A project is a scene file plus a name, a thumbnail and tags. Everything
 * lives in IndexedDB on this device; nothing is uploaded. As in the original
 * studio, opening something never saves it: only Save does.
 */
import type { SceneBundle } from '@vibe-curator/engine';

export interface Project {
  id: string;
  name: string;
  tags: string[];
  /** One optional folder. A project is in a folder only if the person put it there. */
  folder?: string;
  createdAt: number;
  updatedAt: number;
  /** A small PNG as a data URL. */
  thumb: string;
  bundle: SceneBundle;
}

export type Shelf = 'Living scenes' | 'Clips' | 'Pictures';
export const SHELVES: Shelf[] = ['Living scenes', 'Clips', 'Pictures'];

/** The one shelf a project sits on, decided by what it is made from. */
export function shelfOf(bundle: SceneBundle): Shelf {
  if (bundle.source.kind === 'procedural' || bundle.source.kind === 'generated') return 'Living scenes';
  return bundle.source.kind === 'video' ? 'Clips' : 'Pictures';
}

/** Tags worked out from the scene, so nobody has to file things by hand. */
export function autoTags(bundle: SceneBundle): string[] {
  const s = bundle.scene;
  const tags = [bundle.source.kind === 'generated' ? 'generated scene' : bundle.source.kind === 'procedural' ? 'living scene' : bundle.source.kind === 'video' ? 'clip' : 'picture', s.dither.mode];
  if ((s.treatments ?? []).some((t) => t.enabled)) tags.push('treatment');
  if ((s.living ?? []).some((l) => l.enabled)) tags.push('living');
  if (s.effects.some((e) => e.enabled)) tags.push('effects');
  if ((s.audio?.ambience.kind ?? 'none') !== 'none') tags.push('sound');
  if (bundle.music) tags.push('music');
  return tags;
}

export function filterProjects(list: Project[], by: { query?: string; folder?: string }): Project[] {
  const q = (by.query ?? '').trim().toLowerCase();
  return list
    .filter((p) => (by.folder === undefined || p.folder === by.folder)
      && (!q || p.name.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q))))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

export function uniqueName(name: string, taken: string[]): string {
  if (!taken.includes(name)) return name;
  for (let n = 2; ; n++) if (!taken.includes(`${name} ${n}`)) return `${name} ${n}`;
}

export function newId(): string {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// --- storage -----------------------------------------------------------------

const DB = 'vibe-curator';
const STORE = 'projects';

function store(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: 'id' });
    open.onsuccess = () => resolve(open.result.transaction(STORE, mode).objectStore(STORE));
    open.onerror = () => reject(new Error('This browser would not open its storage, so projects cannot be saved here.'));
  });
}

function settle<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error(request.error?.name === 'QuotaExceededError'
      ? 'This browser is out of room for projects. Delete some, or save scene files instead.'
      : 'The project could not be saved.'));
  });
}

export const library = {
  async all(): Promise<Project[]> { return settle((await store('readonly')).getAll() as IDBRequest<Project[]>); },
  async get(id: string): Promise<Project | undefined> { return settle((await store('readonly')).get(id) as IDBRequest<Project | undefined>); },
  async put(project: Project): Promise<void> { await settle((await store('readwrite')).put(project)); },
  async remove(id: string): Promise<void> { await settle((await store('readwrite')).delete(id)); },
};
