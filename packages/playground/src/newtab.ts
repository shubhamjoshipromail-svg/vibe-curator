/**
 * One press from the studio to the new tab: hand the open scene to the Vibe
 * Curator extension in this same browser. Nothing leaves the machine; the
 * message goes from this page to the extension and nowhere else. When the
 * extension is not there, the caller falls back to saving a scene file.
 */
import type { SceneBundle } from '@vibe-curator/engine';

/** The extension's id on the Chrome Web Store. */
export const EXTENSION_ID = 'niamjnjkmfnlpcejieffodipboacfdnm';
export const EXTENSION_URL = `https://chromewebstore.google.com/detail/vibe-curator/${EXTENSION_ID}`;
const OVERRIDE_KEY = 'vibe.extensionId';

export type Sender = (id: string, message: Record<string, unknown>) => Promise<unknown>;
export type NewTabResult = { ok: true } | { ok: false; reason: 'unreachable' | 'refused'; message: string };

const UNREACHABLE = 'The Vibe Curator extension (0.2.0 or newer) did not answer from this browser.';

/** An unpacked build of the extension has its own id; a person testing one can name it. */
export function extensionId(storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage === 'undefined' ? undefined : localStorage): string {
  let named: string | null = null;
  try { named = storage?.getItem(OVERRIDE_KEY) ?? null; } catch { /* storage switched off: use the store id */ }
  return named && /^[a-p]{32}$/.test(named) ? named : EXTENSION_ID;
}

/** Chrome's own page-to-extension call, when this browser offers it to this page. */
export function browserSender(): Sender | undefined {
  const runtime = (globalThis as { chrome?: { runtime?: { sendMessage?: (id: string, message: unknown) => Promise<unknown> } } }).chrome?.runtime;
  return runtime?.sendMessage ? (id, message) => runtime.sendMessage!(id, message) : undefined;
}

export async function sendToNewTab(bundle: SceneBundle, send: Sender | undefined = browserSender(), id = extensionId()): Promise<NewTabResult> {
  if (!send) return { ok: false, reason: 'unreachable', message: UNREACHABLE };
  // A new tab is silent, and music can be large, so it stays behind.
  const { music: _music, ...file } = bundle as SceneBundle & { music?: unknown };
  const requestId = `web_${crypto.randomUUID().replaceAll('-', '')}`;
  let answer: unknown;
  try { answer = await send(id, { v: 1, type: 'scene-file:set', requestId, file: JSON.stringify(file) }); }
  catch { return { ok: false, reason: 'unreachable', message: UNREACHABLE }; }
  const reply = answer as { ok?: boolean; error?: { code?: string; message?: string } } | undefined;
  if (reply?.ok === true) return { ok: true };
  // An older extension answers too, but only knows the production site's presets.
  if (reply?.error?.code === 'rejected_scene_file') return { ok: false, reason: 'refused', message: reply.error.message ?? 'The extension refused this scene.' };
  return { ok: false, reason: 'unreachable', message: UNREACHABLE };
}
