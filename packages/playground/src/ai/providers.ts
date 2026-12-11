/**
 * The shape of each provider's request and answer, as plain functions so they
 * can be tested without a network. Everything is a direct call from the
 * browser; there is no SDK and no server in between.
 */
import { modelFor, type AiSettings, type ImageProvider, type MusicProvider, type TextProvider } from './keys';

export interface Call { url: string; init: RequestInit }
export interface TextRequest {
  system: string;
  user: string;
  /** JSON Schema of the answer. Every property required, no extra properties: the strict form all providers accept. */
  schema: object;
  image?: { mime: string; base64: string };
  /** A whole generated scene is long, hard code: it gets the stronger model and more room. */
  job?: 'scene';
}
export interface Media { mime: string; base64: string }

const post = (url: string, headers: Record<string, string>, body: unknown): Call =>
  ({ url, init: { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) } });

const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models';
const asJson = (schema: object) => `\n\nAnswer with one JSON object and nothing else, matching this JSON Schema:\n${JSON.stringify(schema)}`;

export function buildTextCall(provider: TextProvider, s: AiSettings, req: TextRequest): Call {
  if (provider === 'anthropic') {
    return post('https://api.anthropic.com/v1/messages', {
      'x-api-key': s.keys.anthropic ?? '',
      'anthropic-version': '2026-10-21',
      // Anthropic asks browsers to say they mean it: the key is the person's own, kept on their device.
      'anthropic-dangerous-direct-browser-access': 'true',
    }, {
      model: modelFor(s, req.job === 'scene' ? 'anthropic.scene' : 'anthropic.text'),
      max_tokens: req.job === 'scene' ? 32000 : 16000,
      system: req.system,
      output_config: { format: { type: 'json_schema', schema: req.schema } },
      messages: [{ role: 'user', content: [
        ...(req.image ? [{ type: 'image', source: { type: 'base64', media_type: req.image.mime, data: req.image.base64 } }] : []),
        { type: 'text', text: req.user },
      ] }],
    });
  }
  if (provider === 'gemini') {
    return post(`${GEMINI}/${modelFor(s, 'gemini.text')}:generateContent`, { 'x-goog-api-key': s.keys.gemini ?? '' }, {
      systemInstruction: { parts: [{ text: req.system + asJson(req.schema) }] },
      contents: [{ role: 'user', parts: [
        ...(req.image ? [{ inlineData: { mimeType: req.image.mime, data: req.image.base64 } }] : []),
        { text: req.user },
      ] }],
      generationConfig: { responseMimeType: 'application/json' },
    });
  }
  const user = req.image
    ? [{ type: 'text', text: req.user }, { type: 'image_url', image_url: { url: `data:${req.image.mime};base64,${req.image.base64}` } }]
    : req.user;
  if (provider === 'openai') {
    return post('https://api.openai.com/v1/chat/completions', { authorization: `Bearer ${s.keys.openai ?? ''}` }, {
      model: modelFor(s, 'openai.text'),
      messages: [{ role: 'system', content: req.system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema: req.schema } },
    });
  }
  // Local and self-hosted servers differ in what they accept, so ask for JSON in words only.
  const custom = s.custom ?? { url: '', model: '' };
  return post(`${custom.url.trim().replace(/\/+$/, '')}/chat/completions`, custom.key?.trim() ? { authorization: `Bearer ${custom.key.trim()}` } : {}, {
    model: custom.model.trim(),
    messages: [{ role: 'system', content: req.system + asJson(req.schema) }, { role: 'user', content: user }],
  });
}

const DECLINED = 'The model declined this request. Try describing it differently.';
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const geminiParts = (json: Json): Json[] => {
  const parts = json.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || !parts.length) {
    if (json.promptFeedback?.blockReason || json.candidates?.[0]?.finishReason === 'SAFETY') throw new Error(DECLINED);
    return [];
  }
  return parts;
};

export function readText(provider: TextProvider, json: Json): string {
  let text = '';
  if (provider === 'anthropic') {
    if (json.stop_reason === 'refusal') throw new Error(DECLINED);
    text = (json.content ?? []).filter((b: Json) => b.type === 'text').map((b: Json) => b.text).join('');
    if (json.stop_reason === 'max_tokens') throw new Error('The answer was cut off before it finished. Ask for something simpler.');
  } else if (provider === 'gemini') {
    text = geminiParts(json).map((p) => p.text ?? '').join('');
  } else {
    const message = json.choices?.[0]?.message;
    if (message?.refusal) throw new Error(DECLINED);
    text = typeof message?.content === 'string' ? message.content : '';
  }
  if (!text.trim()) throw new Error('The model sent back an empty answer. Try again.');
  return text;
}

/** The original studio's wording: a source picture that dithering and treatments can work with. */
export const imagePrompt = (subject: string, style = 'cinematic digital art') => [
  `Create a production-quality widescreen source image for a living visual environment. Subject: ${subject}.`,
  `Art direction: ${style}. Desktop 16:9 composition, strong subject separation, rich fine detail, coherent anatomy and lighting, no text, no border, no UI, no watermark-like lettering.`,
  'Compose it so realtime grid, ASCII, halftone, glow, and motion treatments can track the subject without destroying its identity.',
].join(' ');

export function buildImageCall(provider: ImageProvider, s: AiSettings, subject: string, style?: string): Call {
  const prompt = imagePrompt(subject, style);
  if (provider === 'openai') {
    return post('https://api.openai.com/v1/images/generations', { authorization: `Bearer ${s.keys.openai ?? ''}` },
      { model: modelFor(s, 'openai.image'), prompt, size: '1536x1024', quality: 'low', output_format: 'png', n: 1 });
  }
  return post(`${GEMINI}/${modelFor(s, 'gemini.image')}:generateContent`, { 'x-goog-api-key': s.keys.gemini ?? '' },
    { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '16:9' } } });
}

const inline = (json: Json, kind: 'image' | 'audio'): Media | undefined => {
  const part = geminiParts(json).find((p) => typeof p.inlineData?.data === 'string' && String(p.inlineData.mimeType ?? '').startsWith(`${kind}/`));
  return part ? { mime: part.inlineData.mimeType, base64: part.inlineData.data } : undefined;
};

export function readImage(provider: ImageProvider, json: Json): Media {
  const media = provider === 'openai'
    ? (typeof json.data?.[0]?.b64_json === 'string' ? { mime: 'image/png', base64: json.data[0].b64_json as string } : undefined)
    : inline(json, 'image');
  if (!media) throw new Error('The provider sent back no picture. Try again, or describe it differently.');
  return media;
}

export function buildMusicCall(provider: MusicProvider, s: AiSettings, input: string, instrumental = true): Call {
  if (provider === 'elevenlabs') {
    // Answers with the audio itself, not JSON: use sendForBlob.
    return post('https://api.elevenlabs.io/v1/music', { 'xi-api-key': s.keys.elevenlabs ?? '' },
      { prompt: input, music_length_ms: 30000, model_id: modelFor(s, 'elevenlabs.music'), force_instrumental: instrumental });
  }
  return post(`${GEMINI}/${modelFor(s, 'gemini.music')}:generateContent`, { 'x-goog-api-key': s.keys.gemini ?? '' },
    { contents: [{ role: 'user', parts: [{ text: input }] }], generationConfig: { responseModalities: ['AUDIO'] } });
}

export function readMusic(json: Json): Media {
  const media = inline(json, 'audio');
  if (!media) throw new Error('The provider sent back no audio. Try again, or describe the music differently.');
  return media;
}

const NAMES: Record<string, string> = { anthropic: 'Claude', openai: 'OpenAI', gemini: 'Gemini', elevenlabs: 'ElevenLabs', custom: 'Your endpoint' };

/** A failure in plain words. The provider's own text is never passed through whole: it can repeat the key. */
export function explainFailure(provider: string, status: number, body: string): string {
  const name = NAMES[provider] ?? provider;
  if (status === 0) return `${name} could not be reached. Check your connection${provider === 'custom' ? ', that the server is running, and that it allows requests from this page' : ''}.`;
  if (status === 401 || status === 403) return `${name} did not accept that key. Check it under Keys.`;
  if (status === 429 && /free.tier|limit: 0/i.test(body)) return `This ${name} key is on the free plan, which does not include this. Turn on billing for the key with ${name}, or use another provider.`;
  if (status === 429) return `${name} is busy or out of quota for this key. Wait a moment, or check the account's billing.`;
  let detail = '';
  try {
    const parsed = JSON.parse(body) as Json;
    detail = String(parsed.error?.message ?? parsed.message ?? '');
  } catch { /* not JSON */ }
  detail = detail.replace(/\b(sk|key|AIza)[-_A-Za-z0-9]{8,}\S*/g, '…').slice(0, 240);
  if (status === 404 || /model/i.test(detail)) return `${name} does not know the model this is set to use${detail ? ` (${detail})` : ''}. Choose another under Keys.`;
  if (status >= 500) return `${name} is having trouble right now. Try again in a minute.`;
  return `${name} refused the request${detail ? `: ${detail}` : ` (${status})`}.`;
}

async function request(provider: string, call: Call, signal?: AbortSignal): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(call.url, { ...call.init, signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new Error('Stopped.');
    throw new Error(explainFailure(provider, 0, ''));
  }
  if (!res.ok) throw new Error(explainFailure(provider, res.status, await res.text()));
  return res;
}

/** Make a call whose answer is the file itself. */
export async function sendForBlob(provider: string, call: Call, signal?: AbortSignal): Promise<Blob> {
  return (await request(provider, call, signal)).blob();
}

/** Make a call and return the parsed answer, or throw a plain-words error. */
export async function send(provider: string, call: Call, signal?: AbortSignal): Promise<Json> {
  const body = await (await request(provider, call, signal)).text();
  try { return JSON.parse(body) as Json; } catch { throw new Error(`${NAMES[provider] ?? provider} sent back something that could not be read.`); }
}

/** Free check that a key works: list the provider's models. Returns their ids. */
export async function testKey(provider: TextProvider, s: AiSettings): Promise<string[]> {
  const call: Call = provider === 'anthropic'
    ? { url: 'https://api.anthropic.com/v1/models?limit=100', init: { headers: { 'x-api-key': s.keys.anthropic ?? '', 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' } } }
    : provider === 'openai'
      ? { url: 'https://api.openai.com/v1/models', init: { headers: { authorization: `Bearer ${s.keys.openai ?? ''}` } } }
      : provider === 'gemini'
        ? { url: `${GEMINI}?pageSize=1000`, init: { headers: { 'x-goog-api-key': s.keys.gemini ?? '' } } }
        : { url: `${(s.custom?.url ?? '').trim().replace(/\/+$/, '')}/models`, init: { headers: s.custom?.key?.trim() ? { authorization: `Bearer ${s.custom.key.trim()}` } : {} } };
  const json = await send(provider, call);
  const list = (json.data ?? json.models ?? []) as Json[];
  return list.map((m) => String(m.id ?? m.name ?? '').replace(/^models\//, '')).filter(Boolean);
}
