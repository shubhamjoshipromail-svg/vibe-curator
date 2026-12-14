import { describe, expect, it } from 'vitest';
import { defaultScene, type SceneBundle } from '@vibe-curator/engine';
import { EXTENSION_ID, extensionId, sendToNewTab } from '../src/newtab';

const bundle = (): SceneBundle => ({
  version: 1,
  scene: { ...defaultScene({ kind: 'generated', ref: 'pond' }), generator: { glsl: 'vec4 scene(vec2 uv){ return vec4(0.1); }', params: [] } },
  source: { kind: 'generated' },
  music: { name: 'rain.mp3', dataUrl: 'data:audio/mpeg;base64,AAAA' },
  meta: { name: 'Pond' },
} as SceneBundle);

describe('handing a scene to the new tab extension', () => {
  it('sends the scene file, without its music, to the extension and reports success', async () => {
    const sent: Array<{ id: string; message: Record<string, unknown> }> = [];
    const result = await sendToNewTab(bundle(), async (id, message) => { sent.push({ id, message }); return { v: 1, requestId: message.requestId, ok: true }; });
    expect(result).toEqual({ ok: true });
    expect(sent[0].id).toBe(EXTENSION_ID);
    expect(sent[0].message.type).toBe('scene-file:set');
    expect(sent[0].message.v).toBe(1);
    const file = JSON.parse(String(sent[0].message.file));
    expect(file.scene.generator.glsl).toContain('vec4 scene');
    expect(file.music).toBeUndefined();
  });

  it('says so plainly when the extension is missing, too old, or refuses the scene', async () => {
    const none = await sendToNewTab(bundle(), undefined);
    expect(none.ok).toBe(false);
    if (!none.ok) expect(none.reason).toBe('unreachable');
    const thrown = await sendToNewTab(bundle(), async () => { throw new Error('Could not establish connection.'); });
    if (!thrown.ok) expect(thrown.reason).toBe('unreachable'); else throw new Error('should fail');
    const silent = await sendToNewTab(bundle(), async () => undefined);
    if (!silent.ok) expect(silent.reason).toBe('unreachable'); else throw new Error('should fail');
    const refused = await sendToNewTab(bundle(), async (_id, m) => ({ v: 1, requestId: m.requestId, ok: false, error: { code: 'rejected_scene_file', message: 'The scene in this file has problems: x' } }));
    expect(refused).toEqual({ ok: false, reason: 'refused', message: 'The scene in this file has problems: x' });
    const old = await sendToNewTab(bundle(), async (_id, m) => ({ v: 1, requestId: m.requestId, ok: false, error: { code: 'rejected_external_request', message: 'Only the production site' } }));
    if (!old.ok) expect(old.reason).toBe('unreachable'); else throw new Error('should fail');
  });

  it('uses the store extension unless a person testing an unpacked build names another', () => {
    expect(extensionId({ getItem: () => null })).toBe(EXTENSION_ID);
    expect(extensionId({ getItem: () => 'abcdefghijklmnopabcdefghijklmnop' })).toBe('abcdefghijklmnopabcdefghijklmnop');
    expect(extensionId({ getItem: () => 'not an id; drop table' })).toBe(EXTENSION_ID);
  });
});
