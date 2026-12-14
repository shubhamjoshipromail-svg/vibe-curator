import { describe, expect, it } from 'vitest';
import { defaultScene } from '../../packages/engine/src/scene';
import { SCENE_HANDOFF, isStudioSender, readSceneHandoff } from '../src/scene-handoff';
import { isTrustedExternalSender } from '../src/core';

const scene = { ...defaultScene({ kind: 'generated', ref: 'pond' }), generator: { glsl: 'vec4 scene(vec2 uv){ return vec4(0.1); }', params: [] } };
const file = JSON.stringify({ version: 1, scene, source: { kind: 'generated' } });
const message = (over: Record<string, unknown> = {}) => ({ v: 1, type: SCENE_HANDOFF, requestId: 'web_0123456789abcdef', file, ...over });

describe('a scene sent from the studio page with one press', () => {
  it('is accepted only from the studio: the published page or a page on this machine', () => {
    for (const origin of ['https://shubhamjoshipromail-svg.github.io', 'http://127.0.0.1:5180', 'http://localhost:41234', 'http://localhost']) expect(isStudioSender(origin)).toBe(true);
    for (const origin of [undefined, '', 'https://evil.example', 'https://github.io', 'https://x.shubhamjoshipromail-svg.github.io.evil.example', 'https://localhost:5180', 'http://127.0.0.1.evil.example', 'http://localhost.evil.example:80', 'https://vibe-curator-production.up.railway.app', 'null']) expect(isStudioSender(origin)).toBe(false);
  });

  it('does not widen the preset handoff, which stays with the production site alone', () => {
    expect(isTrustedExternalSender('http://127.0.0.1:5180', 'http://127.0.0.1:5180/')).toBe(false);
    expect(isTrustedExternalSender('https://shubhamjoshipromail-svg.github.io', 'https://shubhamjoshipromail-svg.github.io/vibe-curator/')).toBe(false);
  });

  it('goes through the same check as a file the person picks', () => {
    const ok = readSceneHandoff(message());
    expect(ok.requestId).toBe('web_0123456789abcdef');
    expect(ok.bundle.source).toEqual({ kind: 'generated' });
    expect(() => readSceneHandoff(message({ file: '{"version":2}' }))).toThrow(/scene file/i);
    expect(() => readSceneHandoff(message({ file: JSON.stringify({ version: 1, scene: { ...scene, generator: { glsl: 'vec4 scene(vec2 uv){ while(true){} return vec4(0.); }', params: [] } }, source: { kind: 'generated' } }) }))).toThrow();
    expect(() => readSceneHandoff(message({ file: 42 }))).toThrow();
    expect(() => readSceneHandoff(message({ v: 2 }))).toThrow();
    expect(() => readSceneHandoff(message({ requestId: 'x' }))).toThrow();
    expect(() => readSceneHandoff(message({ extra: 1 }))).toThrow(/unknown/i);
    expect(() => readSceneHandoff(null)).toThrow();
  });
});
