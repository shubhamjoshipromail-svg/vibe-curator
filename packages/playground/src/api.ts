import type { Scene } from '@vibe-curator/engine';

export type SceneResult = { ok: true; scene: Scene } | { ok: false; errors: string[] };

/** What the page can do, for the control panel and for an agent alike. */
export interface PageApi {
  loadBlob(blob: Blob, kind: 'image' | 'video', name: string, lookId?: string, ref?: string): Promise<SceneResult>;
  openBundle(bundle: unknown): Promise<SceneResult>;
  getScene(): SceneResult;
  setScene(scene: unknown): SceneResult;
  patchScene(patch: unknown): SceneResult;
  addEffect(effect: unknown): SceneResult;
  screenshot(): Promise<Blob>;
  exportAs(format: string, options?: { seconds?: number; fps?: number; scale?: number }): Promise<Blob>;
  describe(): unknown;
  /** Start from one of the built-in animated scenes. */
  openBuiltin(ref: string, lookId?: string): SceneResult;
  /** Attach a looping music track, or pass null to remove it. */
  setMusic(blob: Blob | null, name?: string): Promise<{ music: string | null }>;
  saveProject(name?: string, asCopy?: boolean): Promise<{ id: string; name: string }>;
  listProjects(): Promise<Array<{ id: string; name: string; tags: string[]; folder?: string }>>;
  openProject(id: string): Promise<SceneResult>;
}
