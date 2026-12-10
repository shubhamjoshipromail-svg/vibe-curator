export type SourceKind = 'image' | 'video' | 'unsupported';

export const UNSUPPORTED_MESSAGE = 'That file type is not supported. Use an image or a video.';

export function kindOfFile(type: string): SourceKind {
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  return 'unsupported';
}

/** Colours as a person types them: separated by commas, spaces or new lines. */
export function parseHexList(text: string): string[] {
  return text.split(/[\s,]+/).filter(Boolean);
}

/** The largest size with the picture's shape that fits the box. An unknown picture size fills the box. */
export function containSize(boxW: number, boxH: number, srcW: number, srcH: number): { width: number; height: number } {
  if (!srcW || !srcH) return { width: boxW, height: boxH };
  const k = Math.min(boxW / srcW, boxH / srcH);
  return { width: Math.round(srcW * k), height: Math.round(srcH * k) };
}

export interface LoadedSource { kind: 'image' | 'video'; element: HTMLImageElement | HTMLVideoElement }

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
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
    video.onloadeddata = () => { void video.play().catch(() => {}); resolve(video); };
    video.onerror = () => reject(new Error('That video could not be played by this browser.'));
    video.src = url;
  });
}

export async function loadSource(file: File): Promise<LoadedSource> {
  const kind = kindOfFile(file.type);
  if (kind === 'unsupported') throw new Error(UNSUPPORTED_MESSAGE);
  const url = URL.createObjectURL(file);
  return kind === 'image'
    ? { kind, element: await loadImage(url) }
    : { kind, element: await loadVideo(url) };
}
