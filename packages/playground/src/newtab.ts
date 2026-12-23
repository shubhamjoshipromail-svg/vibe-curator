/**
 * One press from the studio to the new tab: hand the open scene to the Vibe
 * Curator extension in this same browser. Nothing leaves the machine; the
 * message goes from this page to the extension and nowhere else. When the
 * extension is not there, the caller falls back to saving a scene file.
 */
import { PRESET_PALETTES, type SceneBundle } from '@vibe-curator/engine';

/** The extension's id on the Chrome Web Store. */
export const EXTENSION_ID = 'niamjnjkmfnlpcejieffodipboacfdnm';
export const EXTENSION_URL = `https://chromewebstore.google.com/detail/vibe-curator/${EXTENSION_ID}`;
/** The id of a build loaded unpacked from this repository, fixed by `key` in the extension's manifest. */
export const LOCAL_BUILD_ID = 'efpihgaplhabcjgienedleiljpkgoplj';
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

/** Every id worth trying, best first: one the person named, the store's, then a build loaded from this repository. */
export function extensionIds(storage?: Pick<Storage, 'getItem'>): string[] {
  return [...new Set([extensionId(storage), EXTENSION_ID, LOCAL_BUILD_ID])];
}

/** Chrome's own page-to-extension call, when this browser offers it to this page. */
export function browserSender(): Sender | undefined {
  const runtime = (globalThis as { chrome?: { runtime?: { sendMessage?: (id: string, message: unknown) => Promise<unknown> } } }).chrome?.runtime;
  return runtime?.sendMessage ? (id, message) => runtime.sendMessage!(id, message) : undefined;
}

/**
 * What the released extension (0.2.0) can play. It does not change when the
 * studio does, so this list is only touched when a new extension is released.
 */
const PLAYER = {
  dither: ['none', 'bayer2', 'bayer4', 'bayer8', 'blue-noise', 'halftone', 'floyd-steinberg', 'atkinson'],
  palettes: ['mono', 'ink-paper', 'greys4', 'moss4', 'ember4', 'dusk8'],
  motion: ['none', 'drift', 'flow'],
  treatments: ['motion-cells', 'edge-echo', 'tracked-grid'],
  living: ['rain', 'fire', 'light-flicker'],
  ambience: ['none', 'rain', 'wind', 'fire', 'room', 'water'],
  quality: ['light', 'balanced', 'full'],
};

/** The scene as the released extension can play it: anything newer becomes its nearest equal, or is left out. */
export function forNewTab(bundle: SceneBundle): SceneBundle {
  // A new tab is silent, and music can be large, so it stays behind.
  const { music: _music, ...rest } = structuredClone(bundle);
  const s = rest.scene;
  if (!PLAYER.dither.includes(s.dither.mode)) s.dither.mode = 'blue-noise';
  if (s.palette.kind === 'preset' && !PLAYER.palettes.includes(s.palette.name)) {
    const colors = PRESET_PALETTES[s.palette.name];
    s.palette = colors ? { kind: 'custom', colors: colors.slice(0, 16) } : { kind: 'auto', count: 8 };
  }
  if (!PLAYER.motion.includes(s.motion.kind)) s.motion.kind = 'drift';
  if (s.treatments) s.treatments = s.treatments.filter((t) => PLAYER.treatments.includes(t.kind));
  if (s.living) s.living = s.living.filter((l) => PLAYER.living.includes(l.kind));
  if (s.audio && !PLAYER.ambience.includes(s.audio.ambience.kind)) s.audio.ambience.kind = 'none';
  if (s.quality && !PLAYER.quality.includes(s.quality)) s.quality = 'full';
  s.effects = s.effects.filter((e) => e.enabled);
  return rest;
}

export async function sendToNewTab(bundle: SceneBundle, send: Sender | undefined = browserSender(), ids: string | string[] = extensionIds()): Promise<NewTabResult> {
  const missing: NewTabResult = { ok: false, reason: 'unreachable', message: UNREACHABLE };
  if (!send) return missing;
  const file = JSON.stringify(forNewTab(bundle));
  for (const id of [ids].flat()) {
    let answer: unknown;
    try { answer = await send(id, { v: 1, type: 'scene-file:set', requestId: `web_${crypto.randomUUID().replaceAll('-', '')}`, file }); }
    catch { continue; }
    const reply = answer as { ok?: boolean; error?: { code?: string; message?: string } } | undefined;
    if (reply?.ok === true) return { ok: true };
    if (reply?.error?.code === 'rejected_scene_file') return { ok: false, reason: 'refused', message: reply.error.message ?? 'The extension refused this scene.' };
    // An older extension answers too, but only knows the production site's presets: try the next one.
  }
  return missing;
}
