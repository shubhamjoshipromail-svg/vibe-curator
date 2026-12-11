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
}
