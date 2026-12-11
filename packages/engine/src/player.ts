/**
 * The player: put a scene bundle on screen and keep it running.
 * Used by the exported single-file page, and by anything else that only needs
 * to show a finished scene.
 */
import type { SceneBundle } from './export';
import { createRenderer } from './renderer';

function loadElement(source: SceneBundle['source']): Promise<HTMLImageElement | HTMLVideoElement> {
  return new Promise((resolve, reject) => {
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

/** Fill `container` with the scene. The picture is cropped to cover it, like a wallpaper. */
export async function startPlayer(container: HTMLElement, bundle: SceneBundle): Promise<Player> {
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
    const renderer = createRenderer(canvas);
    renderer.setSource(await loadElement(bundle.source));
    const applied = renderer.setScene(bundle.scene);
    if (!applied.ok) throw new Error(`This scene could not be opened: ${applied.errors.join('; ')}`);
    const fit = () => {
      const box = container.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      renderer.resize(box.width * ratio, box.height * ratio);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    fit();
    let running = true;
    const frame = (now: number) => {
      if (!running) return;
      renderer.render(now / 1000);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return { stop() { running = false; observer.disconnect(); renderer.dispose(); } };
  } catch (err) {
    fail(err instanceof Error ? err.message : String(err));
    return { stop() {} };
  }
}
