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
  /** Four moments of the open scene in one picture, and what was measured about them. */
  frames(): Promise<{ mime: string; base64: string; notes: string }>;
  /** The scene file for showing inside a chat: no music, and a photo made small enough to send. */
  bundleForChat(): Promise<unknown>;
  exportAs(format: string, options?: { seconds?: number; fps?: number; scale?: number; caption?: string }): Promise<Blob>;
  describe(): unknown;
  /** Start from one of the built-in animated scenes. */
  openBuiltin(ref: string, lookId?: string): SceneResult;
  /** Attach a looping music track, or pass null to remove it. */
  setMusic(blob: Blob | null, name?: string): Promise<{ music: string | null }>;
  saveProject(name?: string, asCopy?: boolean): Promise<{ id: string; name: string }>;
  listProjects(): Promise<Array<{ id: string; name: string; tags: string[]; folder?: string }>>;
  openProject(id: string): Promise<SceneResult>;
  /** Open a picture made entirely by code. Compiled first; a scene of the same name is refined in place. */
  createGenerated(generated: unknown, lookId?: string): SceneResult;
  /** Change the open generated scene by replacing pieces of its code. Compiled first; on failure nothing changes. */
  editGenerated(edits: unknown, sliders?: unknown): SceneResult;
  /** Show a line from the agent under the ask box. */
  say(text: string): void;
  /** Have the person's own text model write a whole generated scene from a description. */
  generateScene(prompt: string): Promise<{ name: string; notes: string; attempts: number; reviews: number }>;
  /** Hand the open scene to the new tab extension in this browser. */
  useAsNewTab(extensionId?: string): Promise<{ ok: true } | { ok: false; reason: string; message: string }>;
  /** What the person's own keys allow, if they have added any. Null means that kind of generation is not set up. */
  aiAvailable(): { text: string | null; image: string | null; music: string | null };
  /** Make a picture from a description with the person's own key and open it as a new scene. */
  generateImage(prompt: string, style?: string): Promise<SceneResult>;
  /** Make 30 seconds of music from a description with the person's own key and attach it. */
  generateMusic(prompt: string): Promise<{ music: string; provider: string }>;
  /** Have a model that can see place living effects and choose an ambience for the open picture. */
  directScene(hint?: string): Promise<{ rationale: string; living: number; ambience: string }>;
}
