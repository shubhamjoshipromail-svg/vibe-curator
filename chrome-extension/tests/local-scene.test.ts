import { describe, expect, it } from 'vitest';
import { defaultScene } from '../../packages/engine/src/scene';
import { MAX_SCENE_FILE_CHARS, checkSceneFile } from '../src/local-scene';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';
const good = (dataUrl = PNG, kind: 'image' | 'video' = 'image') =>
  JSON.stringify({ version: 1, scene: defaultScene({ kind, ref: 'koi.png' }), source: { kind, dataUrl } });

describe('scene files on the new tab', () => {
  it('accepts a scene file made by the playground or the plugin', () => {
    const result = checkSceneFile(good());
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.bundle.scene.dither.mode).toBe('bayer4');
    expect(checkSceneFile(good('data:video/webm;base64,GkXfo0AgQoaBAUL3', 'video')).ok).toBe(true);
  });

  it('accepts a built-in animated scene, which carries no picture', () => {
    const scene = defaultScene({ kind: 'procedural', ref: 'living-koi' });
    const result = checkSceneFile(JSON.stringify({ version: 1, scene, source: { kind: 'procedural' }, meta: { name: 'Koi' } }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.bundle.source).toEqual({ kind: 'procedural' });
    // The scene and its source must agree, or the player would have nothing to draw.
    expect(checkSceneFile(JSON.stringify({ version: 1, scene: defaultScene({ kind: 'image', ref: 'a.png' }), source: { kind: 'procedural' } })).ok).toBe(false);
    expect(checkSceneFile(JSON.stringify({ version: 1, scene, source: { kind: 'image', dataUrl: PNG } })).ok).toBe(false);
  });

  it('leaves the music behind: the new tab plays silently and keeps nothing it does not use', () => {
    const file = JSON.parse(good());
    file.music = { name: 'rain.mp3', dataUrl: 'data:audio/mpeg;base64,AAAA' };
    file.meta = { name: 'Rainy koi' };
    const result = checkSceneFile(JSON.stringify(file));
    expect(result.ok).toBe(true);
    if (result.ok) expect(Object.keys(result.bundle).sort()).toEqual(['scene', 'source', 'version']);
  });

  it('refuses anything that is not a scene file, in plain words', () => {
    for (const text of ['', 'not json', '[]', '{"version":2}', JSON.stringify({ version: 1, scene: {}, source: { kind: 'image', dataUrl: PNG } })]) {
      const result = checkSceneFile(text);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toMatch(/scene file|scene in this file/i);
    }
  });

  it('refuses pictures that can carry scripts or come from the network', () => {
    for (const url of ['data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', 'data:text/html;base64,PGh0bWw+', 'https://example.com/a.png', 'blob:abc', 'data:image/png,notbase64']) {
      expect(checkSceneFile(good(url)).ok).toBe(false);
    }
  });

  it('refuses a file too large to keep', () => {
    const result = checkSceneFile(good(`data:image/png;base64,${'A'.repeat(MAX_SCENE_FILE_CHARS)}`));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/too large/);
  });

  it('passes on every problem in the scene itself', () => {
    const bundle = JSON.parse(good());
    bundle.scene.dither.grid = 5;
    const result = checkSceneFile(JSON.stringify(bundle));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('dither.grid');
  });

  it('accepts a scene drawn entirely by code, and refuses one whose file and scene disagree', () => {
    const scene = { ...defaultScene({ kind: 'generated', ref: 'pond' }), generator: { glsl: 'vec4 scene(vec2 uv){ return vec4(uv, 0.0, 1.0); }', params: [] } };
    const result = checkSceneFile(JSON.stringify({ version: 1, scene, source: { kind: 'generated' }, meta: { name: 'Pond' } }));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.bundle.source).toEqual({ kind: 'generated' });
    expect(checkSceneFile(JSON.stringify({ version: 1, scene, source: { kind: 'procedural' } })).ok).toBe(false);
    expect(checkSceneFile(JSON.stringify({ version: 1, scene: defaultScene({ kind: 'generated', ref: 'x' }), source: { kind: 'generated' } })).ok).toBe(false);
  });
});
