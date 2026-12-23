/**
 * A clip made for sharing: the sentence the scene was drawn from types on,
 * the scene plays, the look flips through three kinds of dither, and the
 * last line says where it came from. One tall frame (4:5), the shape feeds
 * give the most room to.
 */
import { enoughFrames, pause, type Scene } from '@vibe-curator/engine';
import { LOOKS } from './looks';

export interface ClipPart { from: number; to: number; look: string }

/** Looks that read clearly at a glance, in the order they are shown. */
const FLIPS = ['bayer-1bit', 'dusk', 'moss', 'newsprint'];
export const CLIP_SECONDS = 12;
export const CLIP_SIZE = { width: 1080, height: 1350 };
export const CLIP_CREDIT = 'github.com/shubhamjoshipromail-svg/vibe-curator';

/** What is on screen when. '' is the scene as the person has it. */
export function clipPlan(worn: string, length = CLIP_SECONDS): ClipPart[] {
  const seconds = Math.min(30, Math.max(9, length));
  const looks = FLIPS.filter((id) => id !== worn).slice(0, 3);
  const flip = Math.max(1.5, seconds / 7);
  const tail = Math.max(1, seconds / 10);
  const head = seconds - tail - flip * looks.length;
  const parts: ClipPart[] = [{ from: 0, to: head, look: '' }];
  for (const look of looks) parts.push({ from: parts[parts.length - 1].to, to: parts[parts.length - 1].to + flip, look });
  parts.push({ from: parts[parts.length - 1].to, to: seconds, look: '' });
  return parts;
}

export function lookAt(plan: ClipPart[], time: number): string {
  return plan.find((p) => time >= p.from && time < p.to)?.look ?? '';
}

/** The sentence as typed so far. Done by 2.5 seconds however long it is. */
export function typedSoFar(text: string, time: number): string {
  const perSecond = Math.max(22, text.length / 2.5);
  return text.slice(0, Math.max(0, Math.floor((time - 0.25) * perSecond)));
}

export function wrapWords(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The scene in another look. Two-colour looks get more light, or a dusk or night scene comes out nearly black. */
export function flipTo(scene: Scene, look: string): Scene {
  const next = LOOKS.find((l) => l.id === look)!.apply(scene);
  if (next.palette.kind === 'preset' && (next.palette.name === 'mono' || next.palette.name === 'ink-paper')) {
    next.tone = { ...next.tone, brightness: Math.max(next.tone?.brightness ?? 0, 0.3), contrast: Math.max(next.tone?.contrast ?? 0, 0.25) };
  }
  return next;
}

/** The two small lines around the picture. They must be true of the scene they are on. */
export function clipWords(kind: Scene['source']['kind']): { top: string; bottom: string } {
  if (kind === 'generated') return { top: 'I TYPED ONE SENTENCE', bottom: 'DRAWN LIVE BY CODE. NOT A VIDEO.' };
  if (kind === 'image') return { top: 'ONE STILL PICTURE', bottom: 'BROUGHT TO LIFE IN PIXELS.' };
  return { top: 'A LIVING SCENE', bottom: 'REDRAWN LIVE IN PIXELS.' };
}

export interface ClipDeps {
  scene: Scene;
  worn: string;
  caption: string;
  /** Show this scene. Called when the look changes, and once more at the end to put things back. */
  show(scene: Scene): void;
  /** Draw the frame for `time` and return its pixels. */
  frame(time: number): { width: number; height: number; data: Uint8Array | Uint8ClampedArray };
  seconds?: number;
}

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Record the clip with the browser's own recorder. Takes as long as the clip is. */
export async function recordClip(deps: ClipDeps): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') throw new Error('This browser cannot record video.');
  const mimeType = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  if (!mimeType) throw new Error('This browser has no video format it can record.');
  const fps = 30;
  const plan = clipPlan(deps.worn, deps.seconds ?? CLIP_SECONDS);
  const seconds = plan[plan.length - 1].to;
  const W = CLIP_SIZE.width;
  const small = document.createElement('canvas');
  const lines = wrapWords(deps.caption, 30).slice(0, 4);
  const lineHeight = 62;
  const pad = 60;
  const top = 150 + lines.length * lineHeight + 30;      // where the picture starts
  // The frame is as tall as the picture needs and no taller than 4:5, so a wide scene leaves no empty band.
  const first = deps.frame(5);
  const room = { width: W - pad * 2, height: Math.min(CLIP_SIZE.height - top - 180, Math.round((W - pad * 2) * first.height / first.width)) };
  const H = Math.ceil((top + room.height + 180) / 2) * 2;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const stream = canvas.captureStream(0);
  const track = stream.getVideoTracks()[0] as MediaStreamTrack & { requestFrame?: () => void };
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 14_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });
  const words = clipWords(deps.scene.source.kind);
  let showing = '', drawn = 0;
  try {
    recorder.start();
    // Paced by the clock, not by counting frames: a slow machine gets fewer frames, never a slower clip.
    const began = performance.now();
    for (let t = 0; t < seconds; t = (performance.now() - began) / 1000) {
      const look = lookAt(plan, t);
      if (look !== showing) { showing = look; deps.show(look ? flipTo(deps.scene, look) : deps.scene); }
      const grid = deps.frame(t + 5);
      if (small.width !== grid.width || small.height !== grid.height) { small.width = grid.width; small.height = grid.height; }
      small.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(grid.data), grid.width, grid.height), 0, 0);

      ctx.fillStyle = '#08070c';
      ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = 'rgba(236,230,221,0.55)';
      ctx.font = `500 26px ${MONO}`;
      ctx.fillText(words.top, pad, 96);
      // The sentence, typed on, with a block cursor until the looks begin.
      ctx.fillStyle = '#ece6dd';
      ctx.font = `600 50px ${SANS}`;
      let left = typedSoFar(deps.caption, t).length;
      let cursor = { x: pad, y: 150 + lineHeight - 14 };
      lines.forEach((line, n) => {
        const shown = line.slice(0, Math.max(0, left));
        left -= line.length + 1;
        const y = 150 + (n + 1) * lineHeight - 14;
        ctx.fillText(shown, pad, y);
        if (shown.length || n === 0) cursor = { x: pad + ctx.measureText(shown).width + 6, y };
      });
      if (t < plan[0].to && Math.floor(t * 2.5) % 2 === 0) ctx.fillRect(cursor.x, cursor.y - 40, 22, 46);

      // The picture, as large as fits, with hard pixel edges.
      const scale = Math.min(room.width / grid.width, room.height / grid.height);
      const w = Math.round(grid.width * scale), h = Math.round(grid.height * scale);
      const x = Math.round((W - w) / 2), y = top + Math.round((room.height - h) / 2);
      ctx.imageSmoothingEnabled = scale < 2 && Math.abs(scale - Math.round(scale)) > 0.02;
      ctx.drawImage(small, x, y, w, h);
      ctx.strokeStyle = 'rgba(236,230,221,0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);

      ctx.font = `500 26px ${MONO}`;
      ctx.fillStyle = 'rgba(236,230,221,0.55)';
      const label = look ? `LOOK: ${LOOKS.find((l) => l.id === look)!.label.toUpperCase()}` : words.bottom;
      ctx.fillText(label, pad, H - 122);
      ctx.fillStyle = '#ece6dd';
      ctx.font = `600 30px ${SANS}`;
      ctx.fillText('Vibe Curator: free, open source, runs on your machine', pad, H - 76);
      ctx.fillStyle = 'rgba(236,230,221,0.55)';
      ctx.font = `400 24px ${MONO}`;
      ctx.fillText(CLIP_CREDIT, pad, H - 38);

      track.requestFrame?.();
      drawn++;
      await pause(Math.max(0, (t + 1 / fps) * 1000 - (performance.now() - began)));
    }
    recorder.stop();
    await stopped;
    enoughFrames(drawn, seconds, fps);
  } finally {
    track.stop();
    deps.show(deps.scene);
  }
  return new Blob(chunks, { type: mimeType.split(';')[0] });
}
