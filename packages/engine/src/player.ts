/**
 * The player: put a scene file on screen and keep it running.
 * Used by the exported single-file page and the browser extension, and by
 * anything else that only needs to show a finished scene.
 */
import type { SceneBundle } from './export';
import { FRAME_RATE, createRuntime } from './runtime';
import type { SourceElement } from './renderer';

export function loadMedia(source: SceneBundle['source']): Promise<SourceElement | null> {
  return new Promise((resolve, reject) => {
    if (source.kind === 'procedural' || source.kind === 'generated') { resolve(null); return; }
    if (source.kind === 'image') {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('The scene\'s picture could not be read.'));
      img.src = source.dataUrl;
      return;
    }
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.onloadeddata = () => { void video.play().catch(() => {}); resolve(video); };
    video.onerror = () => reject(new Error('The scene\'s video could not be played by this browser.'));
    video.src = source.dataUrl;
  });
}

export interface Player { stop(): void }
export interface PlayerOptions {
  /** Offer the scene's own sound behind a "Start sound" button. Default true. */
  sound?: boolean;
}

/** True when a scene file has anything to hear. */
export function hasSound(bundle: SceneBundle): boolean {
  return Boolean(bundle.music) || (bundle.scene.audio?.ambience.kind ?? 'none') !== 'none';
}

/** Fill `container` with the scene. The picture is cropped to cover it, like a wallpaper. */
export async function startPlayer(container: HTMLElement, bundle: SceneBundle, options: PlayerOptions = {}): Promise<Player> {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.replaceChildren(canvas);
  const fail = (message: string) => {
    const p = document.createElement('p');
    p.textContent = message;
    p.style.cssText = 'color:#f2a77c;font:16px system-ui;padding:24px;margin:0';
    container.replaceChildren(p);
  };
  try {
    const runtime = createRuntime(canvas);
    runtime.setMedia(await loadMedia(bundle.source));
    const applied = runtime.setScene(bundle.scene);
    if (!applied.ok) throw new Error(`This scene could not be opened: ${applied.errors.join('; ')}`);
    const fit = () => {
      const box = container.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      runtime.renderer.resize(box.width * ratio, box.height * ratio);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    fit();

    if (options.sound !== false && hasSound(bundle)) {
      if (bundle.music) runtime.sound.setMusic(bundle.music.dataUrl);
      const button = document.createElement('button');
      button.textContent = 'Start sound';
      button.style.cssText = 'position:absolute;left:16px;bottom:16px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.55);color:#fff;font:13px system-ui;cursor:pointer';
      button.onclick = () => {
        if (runtime.sound.started()) { runtime.sound.setMuted(button.textContent === 'Mute'); button.textContent = button.textContent === 'Mute' ? 'Unmute' : 'Mute'; return; }
        void runtime.sound.start().then(() => { button.textContent = 'Mute'; });
      };
      if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
      container.append(button);
    }

    let running = true;
    let last = -Infinity;
    const gap = 1000 / FRAME_RATE[bundle.scene.quality ?? 'full'] - 2;
    const frame = (now: number) => {
      if (!running) return;
      if (now - last >= gap) { last = now; runtime.render(now / 1000); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return { stop() { running = false; observer.disconnect(); runtime.dispose(); } };
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
    return { stop() {} };
  }
}
