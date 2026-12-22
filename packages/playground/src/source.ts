import type { SceneEffect } from '@vibe-curator/engine';

export type SourceKind = 'image' | 'video' | 'audio' | 'scene' | 'unsupported';

export const UNSUPPORTED_MESSAGE = 'That file type is not supported. Use an image, a video, a music file, or a .vibe.json scene file.';

/** What a dropped file is, by its type and, for scene files, its name. */
export function kindOfFile(type: string, name = ''): SourceKind {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type === 'application/json' || name.toLowerCase().endsWith('.json')) return 'scene';
  return 'unsupported';
}

/** Colours as a person types them: separated by commas, spaces or new lines. */
export function parseHexList(text: string): string[] {
  return text.split(/[\s,]+/).filter(Boolean);
}

/**
 * An effect as an agent hands it back: either the JSON the prompt asks for, or
 * just the shader code, with or without a code fence around it.
 */
export function parsePastedEffect(text: string): SceneEffect {
  const body = text.trim().replace(/^```[a-z]*\s*\n?/i, '').replace(/\n?```\s*$/, '').trim();
  if (!body) throw new Error('Paste an effect first.');
  if (body.startsWith('{')) {
    let parsed: Record<string, unknown>;
    try { parsed = JSON.parse(body) as Record<string, unknown>; }
    catch { throw new Error('That looks like JSON but could not be read. Paste the whole reply, or just the shader code.'); }
    if (typeof parsed.glsl !== 'string') throw new Error('The pasted JSON has no "glsl" field.');
    return {
      name: typeof parsed.name === 'string' ? parsed.name : 'pasted-effect',
      glsl: parsed.glsl,
      params: Array.isArray(parsed.params) ? (parsed.params as SceneEffect['params']) : [],
      intensity: typeof parsed.intensity === 'number' ? parsed.intensity : 1,
      enabled: true,
    };
  }
  return { name: 'pasted-effect', glsl: body, params: [], intensity: 1, enabled: true };
}

/** The largest size with the picture's shape that fits the box. An unknown picture size fills the box. */
export function containSize(boxW: number, boxH: number, srcW: number, srcH: number): { width: number; height: number } {
  if (!srcW || !srcH) return { width: boxW, height: boxH };
  const k = Math.min(boxW / srcW, boxH / srcH);
  return { width: Math.round(srcW * k), height: Math.round(srcH * k) };
}

export interface LoadedSource {
  kind: 'image' | 'video';
  element: HTMLImageElement | HTMLVideoElement;
  /** The original bytes, kept so the scene can be saved with its picture. */
  blob: Blob;
  /** Stop playback and free the file. Called when another source takes its place. */
  release(): void;
}

/**
 * Holds the one source on screen.
 *
 * Without this, every dropped video would keep decoding in the background
 * after it was replaced, and two quick drops would show whichever finished
 * loading last rather than whichever was dropped last.
 */
export function createSourceSlot<T extends { release(): void }>() {
  let latest = 0;
  let held: T | null = null;
  return {
    /** Call when a load starts. Pass the token back to accept(). */
    begin(): number { return ++latest; },
    /** Take a finished load. A load that is no longer the newest is released and refused. */
    accept(token: number, item: T): boolean {
      if (token !== latest) { item.release(); return false; }
      held?.release();
      held = item;
      return true;
    },
    /** True while `token` is still the newest load. */
    isLatest(token: number): boolean { return token === latest; },
    current(): T | null { return held; },
  };
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => (img.naturalWidth ? resolve(img) : reject(new Error('That image has no size of its own, so it cannot be shown.')));
    img.onerror = () => reject(new Error('That image could not be read.'));
    img.src = url;
  });
}

function loadVideo(url: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    const timer = setTimeout(() => reject(new Error('That video took too long to start.')), 15000);
    video.onloadeddata = () => {
      clearTimeout(timer);
      if (!video.videoWidth) { reject(new Error('That file has no picture track.')); return; }
      void video.play().catch(() => {});
      resolve(video);
    };
    video.onerror = () => { clearTimeout(timer); reject(new Error('That video could not be played by this browser.')); };
    video.src = url;
  });
}

/** Turn image or video bytes into something the renderer can draw. */
export async function loadSource(blob: Blob, kind: 'image' | 'video'): Promise<LoadedSource> {
  const url = URL.createObjectURL(blob);
  try {
    if (kind === 'image' && blob.type === 'image/svg+xml') {
      // A drawing becomes pixels once, here: graphics cards read one without a set size as a blank,
      // and the new tab takes only plain pictures.
      const drawn = await loadImage(url);
      const k = 1920 / Math.max(drawn.naturalWidth, drawn.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(drawn.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(drawn.naturalHeight * k));
      canvas.getContext('2d')!.drawImage(drawn, 0, 0, canvas.width, canvas.height);
      const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
      if (!png) throw new Error('That drawing could not be read.');
      URL.revokeObjectURL(url);
      return loadSource(png, 'image');
    }
    if (kind === 'image') {
      return { kind, element: await loadImage(url), blob, release: () => URL.revokeObjectURL(url) };
    }
    const video = await loadVideo(url);
    return {
      kind,
      element: video,
      blob,
      release: () => {
        video.pause();
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(url);
      },
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  // fetch() of a data: URL stays inside the browser; nothing leaves the machine.
  return (await fetch(dataUrl)).blob();
}
