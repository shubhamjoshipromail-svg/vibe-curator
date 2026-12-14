/**
 * A second door into the scene-file path: the open studio page hands the New
 * Tab a scene with one press, instead of the person saving a file and picking
 * it here. What arrives is the text of a scene file and goes through the same
 * check as a picked file (local-scene.ts). This is not the website handoff in
 * core.ts, which carries presets from the production site and stays as it is.
 */
import { checkSceneFile, type SceneFile } from './local-scene';

export const SCENE_HANDOFF = 'scene-file:set';

const PUBLISHED_STUDIO = 'https://shubhamjoshipromail-svg.github.io';
/** A studio served from this machine: the plugin's preview tab or a dev server, on any port. */
const LOCAL_STUDIO = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;
const REQUEST_ID = /^[a-zA-Z0-9_-]{8,96}$/;

export function isStudioSender(origin?: string): boolean {
  return typeof origin === 'string' && (origin === PUBLISHED_STUDIO || LOCAL_STUDIO.test(origin));
}

export function isSceneHandoff(raw: unknown): boolean {
  return typeof raw === 'object' && raw !== null && (raw as { type?: unknown }).type === SCENE_HANDOFF;
}

export function readSceneHandoff(raw: unknown): { requestId: string; bundle: SceneFile } {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new Error('That is not a Vibe Curator scene file.');
  const message = raw as Record<string, unknown>;
  const unknown = Object.keys(message).filter((k) => !['v', 'type', 'requestId', 'file'].includes(k));
  if (unknown.length) throw new Error(`Unknown fields in the request: ${unknown.join(', ')}.`);
  if (message.v !== 1 || message.type !== SCENE_HANDOFF) throw new Error('This extension does not understand that request.');
  if (typeof message.requestId !== 'string' || !REQUEST_ID.test(message.requestId)) throw new Error('The request has no usable id.');
  if (typeof message.file !== 'string') throw new Error('That is not a Vibe Curator scene file.');
  const checked = checkSceneFile(message.file);
  if (!checked.ok) throw new Error(checked.error);
  return { requestId: message.requestId, bundle: checked.bundle };
}
