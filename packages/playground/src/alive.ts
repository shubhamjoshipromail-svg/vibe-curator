import type { Scene } from '@vibe-curator/engine';

/**
 * A still picture starts with a slow drift, so it is alive the moment it
 * opens. The dither stays put while the picture moves under it, which is what
 * makes the grain shimmer. Movement in the editor changes it or turns it off.
 */
export function bringToLife(scene: Scene): Scene {
  if (scene.source.kind !== 'image') return scene;
  return { ...scene, motion: { kind: 'drift', amount: 0.02, speed: 0.75 } };
}
