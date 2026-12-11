/**
 * The runtime: everything a scene needs to play, wired together. The renderer
 * draws, the stage handles treatments, living effects and built-in animated
 * sources, and the sound engine plays the ambience and music. The playground,
 * the exported page and the extension all use this, so a scene looks and
 * sounds the same everywhere.
 */
import { createSound, type SoundEngine } from './audio';
import type { Frames } from './export';
import { effectiveMotion } from './feel';
import { createRenderer, type Renderer, type SourceElement } from './renderer';
import type { Scene, ValidateResult } from './scene';
import { createStage, type Stage } from './stage';
import { needsStage } from './stage-math';

export interface Runtime {
  readonly renderer: Renderer;
  readonly stage: Stage;
  readonly sound: SoundEngine;
  /** The picture or clip, or null for a scene that paints its own. */
  setMedia(media: SourceElement | null): void;
  setScene(scene: Scene): ValidateResult;
  /** Draw the frame for `time` seconds. Use this, not renderer.render, so treatments keep up. */
  render(time: number): boolean;
  /** For exports: draws and reads frames with treatments kept in step. */
  frames(): Frames;
  /** The natural size of what is on screen, for fitting the canvas. */
  shape(): { width: number; height: number };
  dispose(): void;
}

export const FRAME_RATE = { light: 15, balanced: 30, full: 60 } as const;

export function createRuntime(canvas: HTMLCanvasElement): Runtime {
  const renderer = createRenderer(canvas);
  const stage = createStage();
  const sound = createSound();
  let media: SourceElement | null = null;
  let scene: Scene | null = null;
  let staged = false;
  let feeding: 'stage' | 'media' | null = null;
  let lastTime = 0;

  /** Point the renderer at the stage or straight at the media, whichever the scene needs. */
  function route() {
    if (!scene) {
      if (media && feeding !== 'media') { renderer.setSource(media); feeding = 'media'; }
      return;
    }
    staged = needsStage(scene);
    stage.setScene(scene, effectiveMotion(scene));
    if (staged) {
      stage.update(lastTime, true);
      if (feeding !== 'stage') { renderer.setSource(stage.canvas); feeding = 'stage'; }
    } else if (media && feeding !== 'media') {
      renderer.setSource(media);
      feeding = 'media';
    }
    renderer.setStaged(staged);
  }

  return {
    renderer,
    stage,
    sound,

    setMedia(next) {
      media = next;
      stage.setMedia(next);
      if (feeding === 'media') feeding = null;
      route();
    },

    setScene(next) {
      const result = renderer.setScene(next);
      if (!result.ok) return result;
      scene = renderer.scene();
      route();
      sound.setScene(scene.audio);
      return { ok: true, scene };
    },

    render(time) {
      lastTime = time;
      if (staged) stage.update(time);
      renderer.setAudio(sound.levels());
      return renderer.render(time);
    },

    frames() {
      return { render: (time: number) => this.render(time), readGrid: () => renderer.readGrid(), palette: () => renderer.palette(), scene: () => renderer.scene() };
    },

    shape() {
      if (staged || !media) return { width: stage.canvas.width, height: stage.canvas.height };
      const m = media as { videoWidth?: number; videoHeight?: number; naturalWidth?: number; naturalHeight?: number; width: number; height: number };
      return { width: m.videoWidth || m.naturalWidth || m.width, height: m.videoHeight || m.naturalHeight || m.height };
    },

    dispose() {
      sound.stop();
      renderer.dispose();
    },
  };
}
