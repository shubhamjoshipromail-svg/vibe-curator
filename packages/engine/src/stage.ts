/**
 * The stage: a canvas the picture passes through before the renderer when a
 * scene uses treatments, living effects or a built-in animated source.
 *
 * Ported from the original studio's source-aware surface. A small 128x72 copy
 * of the clean frame is analysed for movement, edges and light; treatments are
 * then drawn at full size from that analysis. Analysis only ever sees the
 * clean frame, so a treatment cannot feed on its own output.
 */
import { paintProcedural, type ProceduralId } from './procedural';
import type { LivingEffect, Scene, Treatment } from './scene';
import { SIGNAL_FLOOR, analyseFrame, treatmentSignal } from './stage-math';

type Media = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | ImageBitmap;

export interface StageMetrics { brightness: number; motion: number; centroidX: number }

export interface Stage {
  readonly canvas: HTMLCanvasElement;
  setMedia(media: Media | null): void;
  setScene(scene: Scene, motion: Scene['motion']): void;
  /** Draw the frame for `time`. Returns false when it chose to keep the last one. */
  update(time: number, force?: boolean): boolean;
  metrics(): StageMetrics;
}

const AW = 128, AH = 72;
const RATE = { light: 9, balanced: 13, full: 18 };

function sizeOf(media: Media): { w: number; h: number } {
  if (typeof HTMLVideoElement !== 'undefined' && media instanceof HTMLVideoElement) return { w: media.videoWidth, h: media.videoHeight };
  if (typeof HTMLImageElement !== 'undefined' && media instanceof HTMLImageElement) return { w: media.naturalWidth, h: media.naturalHeight };
  return { w: media.width, h: media.height };
}

/** Draw the picture to fill the canvas, with drift or flow. Flow shifts thin bands along a travelling wave. */
function drawMoved(g: CanvasRenderingContext2D, media: Media, w: number, h: number, t: number, motion: Scene['motion']) {
  const { w: sw, h: sh } = sizeOf(media);
  if (!sw || !sh) return;
  const amount = motion.kind === 'none' ? 0 : motion.amount;
  const scale = Math.max(w / sw, h / sh) * (1 + amount * 2);
  const dw = sw * scale, dh = sh * scale;
  const drift = motion.kind === 'drift';
  const dx = (w - dw) / 2 + (drift ? Math.sin(t * motion.speed) * w * amount : 0);
  const dy = (h - dh) / 2 + (drift ? Math.cos(t * motion.speed * 0.5) * h * amount * 0.55 : 0);
  if (motion.kind !== 'flow') { g.drawImage(media, dx, dy, dw, dh); return; }
  // Enough bands that neighbours differ by less than a pixel, so the wave reads as movement, not tearing.
  const maxOffset = w * amount;
  const span = Math.PI * 2;
  const bands = Math.min(Math.max(Math.ceil((span * maxOffset) / 0.75), 48), 640);
  for (let band = 0; band < bands; band++) {
    const wave = Math.sin(t * motion.speed * 2 + band * (span / bands)) * maxOffset;
    g.drawImage(media, 0, (sh / bands) * band, sw, sh / bands + 1, dx + wave, dy + (dh / bands) * band, dw, dh / bands + 1);
  }
}

export function createStage(width = 960, height = 540): Stage {
  const canvas = document.createElement('canvas');
  const clean = document.createElement('canvas');
  const small = document.createElement('canvas');
  small.width = AW;
  small.height = AH;
  const g = canvas.getContext('2d')!;
  const cg = clean.getContext('2d')!;
  const sg = small.getContext('2d', { willReadFrequently: true })!;
  // Marks are drawn here first, then laid over the picture twice: once blurred
  // for the glow, once sharp. A shadow on every mark asks the graphics process
  // for thousands of blurs a frame, which is enough to make a browser drop it.
  const layer = document.createElement('canvas');
  const lg = layer.getContext('2d')!;
  const picture = g;
  let w = 0, h = 0;
  const resize = (nw: number, nh: number) => {
    if (nw === w && nh === h) return;
    w = canvas.width = clean.width = layer.width = nw;
    h = canvas.height = clean.height = layer.height = nh;
  };
  resize(width, height);

  let media: Media | null = null;
  let scene: Scene | null = null;
  let motion: Scene['motion'] = { kind: 'none', amount: 0, speed: 1 };
  let previous: Float32Array = new Float32Array(AW * AH);
  let hasPrevious = false;
  let lastAt = -Infinity;
  const trails: Float32Array[] = [];
  const metrics: StageMetrics = { brightness: 0, motion: 0, centroidX: 0.5 };

  function drawLiving(effect: LivingEffect, t: number) {
    const r = effect.region;
    const x = r.x * w, y = r.y * h, rw = r.width * w, rh = r.height * h;
    g.save();
    g.beginPath();
    if (effect.mask && effect.mask.length >= 3) {
      effect.mask.forEach((pt, i) => (i ? g.lineTo(pt.x * w, pt.y * h) : g.moveTo(pt.x * w, pt.y * h)));
      g.closePath();
    } else g.rect(x, y, rw, rh);
    g.clip();
    if (effect.kind === 'rain') {
      g.strokeStyle = effect.color ?? '#a9c9e8';
      g.globalAlpha = 0.12 + effect.intensity * 0.3;
      g.lineWidth = Math.max(1, w / 1200);
      const count = Math.round(18 + effect.intensity * 75);
      for (let i = 0; i < count; i++) {
        const seed = (i * 0.61803398875) % 1;
        const px = x + ((seed + t * effect.speed * 0.035) % 1) * rw;
        const py = y + ((i * 0.371 + t * effect.speed * 0.42) % 1) * rh;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px - rw * 0.008, py + rh * 0.055); g.stroke();
      }
    } else if (effect.kind === 'fire') {
      // Sway the picture's own flame pixels. Painting new blobs over good art looks fake.
      const bands = 9;
      g.globalAlpha = 0.72 + effect.intensity * 0.2;
      for (let band = 0; band < bands; band++) {
        const sy = y + (rh / bands) * band, bh = rh / bands + 1;
        const shift = Math.sin(t * effect.speed * 7 + band * 1.7) * rw * 0.025 * effect.intensity * (1 - band / bands);
        g.drawImage(clean, x, sy, rw, bh, x + shift, sy, rw, bh);
      }
    } else {
      const pulse = 0.8 + Math.sin(t * effect.speed * 8) * 0.08 + Math.sin(t * effect.speed * 13.7) * 0.04;
      const cx = x + rw * 0.5, cy = y + rh * 0.65;
      const gradient = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rw, rh) * 1.5);
      gradient.addColorStop(0, effect.color ?? '#ff9b38');
      gradient.addColorStop(1, 'rgba(255,130,30,0)');
      // The clip is lifted for light: a lamp's glow is not confined to the lamp.
      g.restore(); g.save();
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = effect.intensity * 0.16 * pulse;
      g.fillStyle = gradient;
      g.fillRect(x - rw, y - rh, rw * 3, rh * 3);
    }
    g.restore();
  }

  function drawTreatment(t: Treatment, luma: Float32Array, trail: Float32Array, red: Uint8ClampedArray, quality: keyof typeof RATE) {
    const unit = w / 960; // cell sizes are given for a 960-wide picture
    const cell = t.cellSize * unit;
    const cw = w / AW, ch = h / AH;
    const qualityStride = quality === 'light' ? 2 : quality === 'balanced' ? 1.35 : 1;
    const stride = Math.max(t.kind === 'tracked-grid' ? 2 : 1, Math.round((cell / cw) * qualityStride));
    const blur = t.kind === 'tracked-grid' ? 0 : t.glow * 7 * unit; // the grid stays crisp
    lg.clearRect(0, 0, w, h);
    const g = lg; // marks go to the layer, not straight onto the picture
    g.save();
    g.fillStyle = t.color;
    for (let y = 1; y < AH - 1; y += stride) {
      for (let x = 1; x < AW - 1; x += stride) {
        const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0; // stable, so density does not flicker
        if ((hash % 1000) / 1000 > t.density) continue;
        const i = y * AW + x;
        const signal = treatmentSignal(t.kind, luma, trail, i, AW, t.response);
        if (signal < SIGNAL_FLOOR[t.kind]) continue;
        g.globalAlpha = Math.min(0.78, signal) * (0.3 + t.glow * 0.7);
        const size = cell * (0.55 + Math.min(1, signal) * 0.75);
        const px = x * cw, py = y * ch;
        if (t.kind === 'motion-cells') {
          g.fillRect(px - size / 2, py - size / 2, size, Math.max(2, size * 0.35));
        } else if (t.kind === 'edge-echo') {
          g.beginPath();
          g.arc(px, py, Math.max(1.5, size * 0.24), 0, Math.PI * 2);
          g.fill();
        } else {
          const own = `rgb(${red[i * 4]} ${red[i * 4 + 1]} ${red[i * 4 + 2]})`;
          g.strokeStyle = hash % 7 < 5 ? own : t.color;
          g.fillStyle = hash % 11 === 0 ? t.color : own;
          g.lineWidth = Math.max(1, size * 0.12);
          const r = Math.max(1.5, size * 0.3);
          if (hash % 3 === 0) {
            g.beginPath(); g.moveTo(px - r, py); g.lineTo(px + r, py); g.moveTo(px, py - r); g.lineTo(px, py + r); g.stroke();
          } else if (hash % 3 === 1) g.strokeRect(px - r, py - r, r * 2, r * 2);
          else g.fillRect(px - r * 0.55, py - r * 0.55, r * 1.1, r * 1.1);
        }
      }
    }
    g.restore();
    picture.save();
    picture.globalCompositeOperation = 'lighter';
    if (blur > 0.5) {
      picture.filter = `blur(${blur.toFixed(1)}px)`;
      picture.drawImage(layer, 0, 0);
      picture.filter = 'none';
    }
    picture.drawImage(layer, 0, 0);
    picture.restore();
  }

  return {
    canvas,

    setMedia(next) {
      media = next;
      hasPrevious = false;
      trails.length = 0;
      if (next) {
        const s = sizeOf(next);
        if (s.w && s.h) resize(960, Math.max(2, Math.round((960 * s.h) / s.w)));
      } else resize(960, 540);
    },

    setScene(next, nextMotion) {
      scene = next;
      motion = nextMotion;
    },

    update(time, force = false) {
      if (!scene) return false;
      const quality = scene.quality ?? 'balanced';
      // Analysis and upload do not need display rate; the budget keeps things fluid without starving the page.
      if (!force && hasPrevious && time >= lastAt && time - lastAt < 1 / RATE[quality]) return false;
      const dt = Math.min(0.25, Math.max(0, time - lastAt));
      lastAt = time;
      if (media && scene.source.kind !== 'procedural') {
        const s = sizeOf(media);
        if (!s.w || !s.h) return false;
        if (Math.abs(w / h - s.w / s.h) > 0.01) resize(960, Math.max(2, Math.round((960 * s.h) / s.w)));
      }
      cg.clearRect(0, 0, w, h);
      if (scene.source.kind === 'procedural') paintProcedural(scene.source.ref as ProceduralId, cg, w, h, time);
      else if (media) drawMoved(cg, media, w, h, time, motion);
      else return false;

      sg.clearRect(0, 0, AW, AH);
      sg.drawImage(clean, 0, 0, AW, AH);
      let pixels: Uint8ClampedArray;
      try { pixels = sg.getImageData(0, 0, AW, AH).data; }
      catch { g.clearRect(0, 0, w, h); g.drawImage(clean, 0, 0); return true; } // unreadable media still shows, untreated
      const frame = analyseFrame(pixels, previous, AW, hasPrevious);
      metrics.brightness += (frame.brightness - metrics.brightness) * 0.08;
      metrics.motion += (frame.motion - metrics.motion) * 0.12;
      metrics.centroidX += (frame.centroidX - metrics.centroidX) * 0.1;

      const treatments = (scene.treatments ?? []).filter((t) => t.enabled);
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      g.save();
      g.globalAlpha = treatments.length ? Math.max(...treatments.map((t) => t.sourceVisibility)) : 1;
      g.drawImage(clean, 0, 0);
      g.restore();

      for (const effect of scene.living ?? []) if (effect.enabled) drawLiving(effect, time);

      (scene.treatments ?? []).forEach((t, index) => {
        if (!t.enabled) return;
        const trail = (trails[index] ??= new Float32Array(AW * AH));
        const decay = Math.exp(-dt / Math.max(0.05, t.trail));
        for (let i = 0; i < trail.length; i++) trail[i] = Math.max(frame.difference[i], trail[i] * decay);
        drawTreatment(t, frame.luma, trail, pixels, quality);
      });
      previous = frame.luma;
      hasPrevious = true;
      return true;
    },

    metrics: () => ({ ...metrics }),
  };
}
