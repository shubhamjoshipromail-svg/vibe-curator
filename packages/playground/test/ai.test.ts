import { describe, expect, it } from 'vitest';
import { defaultScene } from '@vibe-curator/engine';
import { DEFAULT_MODELS, capabilities, emptySettings, musicProviders, loadSettings, modelFor, saveSettings, withSessionKeys } from '../src/ai/keys';
import { extractJson } from '../src/ai/json';
import { buildImageCall, buildMusicCall, buildTextCall, explainFailure, readImage, readMusic, readText } from '../src/ai/providers';
import { createEffect, createGeneratedScene } from '../src/ai/effect-gen';
import { planToPatch } from '../src/ai/direct';
import { instrumentalOnly, musicInput } from '../src/ai/media-gen';

const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};
const SCHEMA = { type: 'object', properties: { a: { type: 'string' } }, required: ['a'], additionalProperties: false };

describe('keys', () => {
  it('starts with nothing switched on, so the page never calls anyone by default', () => {
    expect(capabilities(emptySettings())).toEqual({ text: null, image: null, music: null });
  });

  it('keeps keys in the storage it is given and survives a damaged entry', () => {
    const store = memory();
    const s = emptySettings();
    s.keys.openai = 'sk-test';
    saveSettings(store, s);
    expect(loadSettings(store).keys.openai).toBe('sk-test');
    store.setItem('vibe-curator.ai', '{not json');
    expect(loadSettings(store)).toEqual(emptySettings());
  });

  it('works out what each key unlocks', () => {
    const s = emptySettings();
    s.keys.openai = 'k';
    expect(capabilities(s)).toEqual({ text: 'openai', image: 'openai', music: null });
    s.keys.elevenlabs = 'e';
    expect(capabilities(s).music).toBe('elevenlabs');
    s.keys.gemini = 'g';
    expect(capabilities(s).music).toBe('gemini');
    expect(musicProviders(s)).toEqual(['gemini', 'elevenlabs']);
    s.keys.anthropic = 'a';
    expect(capabilities(s).text).toBe('anthropic');
    s.text = 'gemini';
    expect(capabilities(s).text).toBe('gemini');
    s.text = 'custom'; // chosen but not set up: fall back to one that works
    expect(capabilities(s).text).toBe('anthropic');
  });

  it('lets a local or self-hosted model write effects with no key at all', () => {
    const s = emptySettings();
    s.custom = { url: 'http://localhost:11434/v1', model: 'qwen2.5-coder' };
    expect(capabilities(s)).toEqual({ text: 'custom', image: null, music: null });
  });

  it('uses the default model until one is chosen', () => {
    const s = emptySettings();
    expect(modelFor(s, 'anthropic.text')).toBe(DEFAULT_MODELS['anthropic.text']);
    s.models['anthropic.text'] = 'claude-opus-5-5';
    expect(modelFor(s, 'anthropic.text')).toBe('claude-opus-5-5');
  });

  it('adds keys handed over for one session without saving them', () => {
    const store = memory();
    const merged = withSessionKeys(emptySettings(), { gemini: 'env-key' });
    expect(merged.keys.gemini).toBe('env-key');
    saveSettings(store, emptySettings());
    expect(loadSettings(store).keys.gemini).toBeUndefined();
  });
});

describe('reading a model\'s answer', () => {
  it('finds the JSON inside fences or chatter', () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(extractJson('Sure! Here it is: {"a":{"b":"}"}} hope that helps')).toEqual({ a: { b: '}' } });
    expect(() => extractJson('no json here')).toThrow(/did not answer in the expected form/);
  });
});

describe('provider calls', () => {
  const s = emptySettings();
  s.keys = { anthropic: 'ak', openai: 'ok', gemini: 'gk' };
  s.custom = { url: 'http://localhost:11434/v1/', model: 'local', key: '' };
  const req = { system: 'SYS', user: 'USER', schema: SCHEMA };

  it('calls Claude directly from the browser with a structured answer', () => {
    const call = buildTextCall('anthropic', s, { ...req, image: { mime: 'image/png', base64: 'AAAA' } });
    expect(call.url).toBe('https://api.anthropic.com/v1/messages');
    const h = call.init.headers as Record<string, string>;
    expect(h['x-api-key']).toBe('ak');
    expect(h['anthropic-dangerous-direct-browser-access']).toBe('true');
    const body = JSON.parse(call.init.body as string);
    expect(body.model).toBe('claude-haiku-5-5');
    expect(body.system).toBe('SYS');
    expect(body.output_config.format).toEqual({ type: 'json_schema', schema: SCHEMA });
    expect(body.messages[0].content[0]).toEqual({ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAAA' } });
    expect(body.temperature).toBeUndefined();
    expect(readText('anthropic', { stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: '{"a":"x"}' }] })).toBe('{"a":"x"}');
    expect(() => readText('anthropic', { stop_reason: 'refusal', content: [] })).toThrow(/declined/);
  });

  it('calls OpenAI with a strict schema, and a custom endpoint without one', () => {
    const open = buildTextCall('openai', s, { ...req, image: { mime: 'image/jpeg', base64: 'BBBB' } });
    expect(open.url).toBe('https://api.openai.com/v1/chat/completions');
    expect((open.init.headers as Record<string, string>).authorization).toBe('Bearer ok');
    const body = JSON.parse(open.init.body as string);
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(body.messages[1].content[1].image_url.url).toBe('data:image/jpeg;base64,BBBB');
    expect(readText('openai', { choices: [{ message: { content: '{"a":"y"}' } }] })).toBe('{"a":"y"}');

    const custom = buildTextCall('custom', s, req);
    expect(custom.url).toBe('http://localhost:11434/v1/chat/completions');
    expect((custom.init.headers as Record<string, string>).authorization).toBeUndefined();
    const cb = JSON.parse(custom.init.body as string);
    expect(cb.response_format).toBeUndefined();
    expect(cb.messages[0].content).toMatch(/Answer with one JSON object/);
  });

  it('calls Gemini with the key in a header, never in the address', () => {
    const call = buildTextCall('gemini', s, req);
    expect(call.url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent');
    expect(call.url).not.toMatch(/gk/);
    expect((call.init.headers as Record<string, string>)['x-goog-api-key']).toBe('gk');
    expect(JSON.parse(call.init.body as string).generationConfig.responseMimeType).toBe('application/json');
    expect(readText('gemini', { candidates: [{ content: { parts: [{ text: '{"a"' }, { text: ':"z"}' }] } }] })).toBe('{"a":"z"}');
    expect(() => readText('gemini', { candidates: [], promptFeedback: { blockReason: 'SAFETY' } })).toThrow(/declined/);
  });

  it('asks for a picture from either provider and reads it back', () => {
    const open = buildImageCall('openai', s, 'a koi pond');
    expect(open.url).toBe('https://api.openai.com/v1/images/generations');
    expect(JSON.parse(open.init.body as string)).toMatchObject({ model: 'gpt-image-2', size: '1536x1024', quality: 'low' });
    expect(readImage('openai', { data: [{ b64_json: 'IMG' }] })).toEqual({ mime: 'image/png', base64: 'IMG' });
    const gem = buildImageCall('gemini', s, 'a koi pond');
    expect(gem.url).toMatch(/gemini-3\.1-flash-image:generateContent$/);
    expect(readImage('gemini', { candidates: [{ content: { parts: [{ text: 'here' }, { inlineData: { mimeType: 'image/jpeg', data: 'JPG' } }] } }] })).toEqual({ mime: 'image/jpeg', base64: 'JPG' });
    expect(() => readImage('openai', { data: [] })).toThrow(/no picture/);
  });

  it('asks Lyria for music and reads the audio back', () => {
    const call = buildMusicCall('gemini', s, 'slow piano');
    expect(call.url).toMatch(/lyria-3-clip-preview:generateContent$/);
    const el = buildMusicCall('elevenlabs', { ...s, keys: { elevenlabs: 'ek' } }, 'slow piano');
    expect(el.url).toBe('https://api.elevenlabs.io/v1/music');
    expect((el.init.headers as Record<string, string>)['xi-api-key']).toBe('ek');
    expect(JSON.parse(el.init.body as string)).toMatchObject({ model_id: 'music_v2', music_length_ms: 30000, prompt: 'slow piano' });
    expect(readMusic({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/mpeg', data: 'MP3' } }] } }] })).toEqual({ mime: 'audio/mpeg', base64: 'MP3' });
    expect(() => readMusic({ candidates: [{ content: { parts: [{ text: 'sorry' }] } }] })).toThrow(/no audio/);
  });

  it('explains a failure in plain words without echoing the key', () => {
    expect(explainFailure('openai', 401, '{"error":{"message":"Incorrect API key provided: sk-abc"}}')).toMatch(/OpenAI did not accept that key/);
    expect(explainFailure('openai', 401, 'sk-abc')).not.toMatch(/sk-abc/);
    expect(explainFailure('gemini', 429, '')).toMatch(/busy or out of quota/);
    expect(explainFailure('gemini', 429, '{"error":{"message":"Quota exceeded for metric: generate_content_free_tier_requests, limit: 0"}}')).toMatch(/free plan[\s\S]*billing/);
    expect(explainFailure('anthropic', 404, '{"error":{"message":"model: nope"}}')).toMatch(/model.*Keys/);
    expect(explainFailure('custom', 0, 'Failed to fetch')).toMatch(/could not be reached/);
  });
});

describe('creating an effect from a description', () => {
  const good = JSON.stringify({ name: 'soft-scan', notes: 'Gentle lines', glsl: 'vec4 effect(vec2 uv, vec4 src){ return src; }', params: [{ label: 'Lines', min: 0, max: 2, value: 9 }] });

  it('returns a ready effect, with slider values pulled into range', async () => {
    const asked: string[] = [];
    const out = await createEffect({ prompt: 'scanlines', palette: ['#000000', '#ffffff'] }, { ask: async (_s, user) => { asked.push(user); return good; }, check: () => ({ ok: true, log: '' }) });
    expect(out.attempts).toBe(1);
    expect(out.effect).toMatchObject({ name: 'soft-scan', enabled: true, intensity: 1 });
    expect(out.effect.params[0].value).toBe(2);
    expect(asked[0]).toMatch(/Effect requested: scanlines/);
    expect(asked[0]).toMatch(/#000000, #ffffff/);
  });

  it('sends the compiler\'s complaint back and tries again', async () => {
    const asked: string[] = [];
    let n = 0;
    const out = await createEffect({ prompt: 'x', palette: [] }, {
      ask: async (_s, user) => { asked.push(user); return good; },
      check: () => (++n === 1 ? { ok: false, log: 'ERROR: 0:3: nope undeclared' } : { ok: true, log: '' }),
    });
    expect(out.attempts).toBe(2);
    expect(asked[1]).toMatch(/previous attempt was rejected/);
    expect(asked[1]).toMatch(/nope undeclared/);
  });

  it('gives up after three tries and says why', async () => {
    await expect(createEffect({ prompt: 'x', palette: [] }, { ask: async () => good, check: () => ({ ok: false, log: 'ERROR: bad' }) }))
      .rejects.toThrow(/three tries[\s\S]*ERROR: bad/);
  });

  it('hands the existing code over when asked to change an effect, and keeps its name', async () => {
    const asked: string[] = [];
    const out = await createEffect({ prompt: 'slower', palette: [], previous: { name: 'my-effect', glsl: 'vec4 effect(vec2 uv, vec4 src){ return src.bgra; }', params: [] } },
      { ask: async (_s, user) => { asked.push(user); return good; }, check: () => ({ ok: true, log: '' }) });
    expect(asked[0]).toMatch(/Change this existing effect[\s\S]*src\.bgra/);
    expect(out.effect.name).toBe('my-effect');
  });

  it('refuses an answer that is not an effect', async () => {
    await expect(createEffect({ prompt: 'x', palette: [] }, { ask: async () => '{"name":"a"}', check: () => ({ ok: true, log: '' }) })).rejects.toThrow(/did not answer in the expected form/);
  });
});

describe('directing a scene from its picture', () => {
  it('turns a plan into living effects and ambience, clamped to what a scene allows', () => {
    const patch = planToPatch({
      rationale: 'A candle on the left, open sky on the right.',
      ambience: 'fire',
      effects: [
        { kind: 'fire', x: 0.1, y: 0.5, width: 0.1, height: 0.2, intensity: 0.7, speed: 1, color: '#ff9b38' },
        { kind: 'rain', x: 0.9, y: -0.2, width: 0.5, height: 3, intensity: 7, speed: 9, color: 'blue' },
        { kind: 'fog', x: 0, y: 0, width: 1, height: 1, intensity: 1, speed: 1, color: '#ffffff' },
      ],
    }, defaultScene({ kind: 'image', ref: 'a.png' }));
    expect(patch.living).toHaveLength(2);
    expect(patch.living![1]).toMatchObject({ kind: 'rain', intensity: 1, speed: 4 });
    expect(patch.living![1].region).toEqual({ x: 0.9, y: 0, width: 0.1, height: 1 });
    expect(patch.living![1].color).toBeUndefined();
    expect(patch.audio!.ambience.kind).toBe('fire');
  });

  it('keeps the volumes someone already set, and ignores an ambience it does not know', () => {
    const scene = defaultScene({ kind: 'image', ref: 'a.png' });
    scene.audio = { ambience: { kind: 'rain', gain: 0.2 }, music: { gain: 0.3 }, master: { gain: 0.9 } };
    const patch = planToPatch({ rationale: '', ambience: 'jazz', effects: [] }, scene);
    expect(patch.audio).toEqual(scene.audio);
    expect(patch.living).toEqual([]);
  });
});

describe('music requests', () => {
  it('is instrumental unless singing is asked for', () => {
    expect(instrumentalOnly('slow ambient piano')).toBe(true);
    expect(instrumentalOnly('a folk song with female vocals')).toBe(false);
    expect(instrumentalOnly('instrumental, no vocals')).toBe(true);
    expect(musicInput('slow piano')).toMatch(/^Create a 30-second instrumental music track\. No vocals/);
    expect(musicInput('a sung lullaby')).toMatch(/^Create a 30-second song with prominent vocals\./);
  });
});

describe('creating a whole scene from a description', () => {
  const good = JSON.stringify({ name: 'Koi Pond!', notes: 'Three koi', glsl: 'vec4 scene(vec2 uv){ return vec4(uv, 0.0, 1.0); }', params: [{ label: 'Fish', min: 1, max: 12, value: 6 }] });

  it('asks with the scene contract and returns the code, name and sliders', async () => {
    const asked: Array<[string, string]> = [];
    const out = await createGeneratedScene({ prompt: 'koi circling a pond' }, { ask: async (s, u) => { asked.push([s, u]); return good; }, check: () => ({ ok: true, log: '' }) });
    expect(asked[0][0]).toMatch(/vec4 scene\(vec2 uv\)/);
    expect(asked[0][1]).toMatch(/Scene requested: koi circling a pond/);
    expect(out).toMatchObject({ name: 'koi-pond', attempts: 1, generator: { params: [{ label: 'Fish', min: 1, max: 12, value: 6 }] } });
  });

  it('retries with the compiler log, and can change an existing scene', async () => {
    const asked: string[] = [];
    let n = 0;
    const out = await createGeneratedScene({ prompt: 'more fish', previous: { name: 'pond', glsl: 'vec4 scene(vec2 uv){ return vec4(0.1); }', params: [] } }, {
      ask: async (_s, u) => { asked.push(u); return good; },
      check: () => (++n === 1 ? { ok: false, log: 'ERROR: 0:2: bad' } : { ok: true, log: '' }),
    });
    expect(asked[0]).toMatch(/Change this existing scene[\s\S]*vec4\(0\.1\)/);
    expect(asked[1]).toMatch(/previous attempt was rejected[\s\S]*ERROR: 0:2: bad/);
    expect(out.name).toBe('pond');
    expect(out.attempts).toBe(2);
  });
});

describe('the model that writes whole scenes', () => {
  const s = { ...emptySettings(), keys: { anthropic: 'k' } };
  const body = (call: { init: RequestInit }) => JSON.parse(String(call.init.body));
  it('is a stronger one than the model for small jobs, and can be overridden', () => {
    const req = { system: 's', user: 'u', schema: {} };
    expect(body(buildTextCall('anthropic', s, req)).model).toBe('claude-haiku-5-5');
    const scene = body(buildTextCall('anthropic', s, { ...req, job: 'scene' }));
    expect(scene.model).toBe('claude-opus-5-5');
    expect(scene.max_tokens).toBe(32000);
    expect(body(buildTextCall('anthropic', { ...s, models: { 'anthropic.scene': 'claude-sonnet-5-5' } }, { ...req, job: 'scene' })).model).toBe('claude-sonnet-5-5');
  });
});
