/**
 * Bring your own keys.
 *
 * Vibe Curator has no server and no account. To generate an effect, a picture
 * or music from a description, the page calls the provider directly with a
 * key the person supplies. Keys are kept in this browser's own storage on this
 * device and are sent only to the provider they belong to. With no key set,
 * the page makes no outside calls at all.
 */
export type TextProvider = 'anthropic' | 'openai' | 'gemini' | 'custom';
export type ImageProvider = 'openai' | 'gemini';
export type MusicProvider = 'gemini' | 'elevenlabs';

/** Which model each job uses. Models change often, so every one can be overridden in the Keys dialog. */
export const DEFAULT_MODELS = {
  'anthropic.text': 'claude-haiku-5-5',
  // Writing a whole picture as code is the hardest job here; a small model draws blobs.
  'anthropic.scene': 'claude-opus-5-5',
  'openai.text': 'gpt-5.6-luna',
  'gemini.text': 'gemini-flash-latest',
  'openai.image': 'gpt-image-2',
  'gemini.image': 'gemini-3.1-flash-image',
  'gemini.music': 'lyria-3-clip-preview',
  'elevenlabs.music': 'music_v2',
} as const;
export type ModelSlot = keyof typeof DEFAULT_MODELS;

export const PROVIDER_NAMES: Record<TextProvider, string> = { anthropic: 'Claude', openai: 'OpenAI', gemini: 'Gemini', custom: 'Your own endpoint' };

export interface AiSettings {
  keys: { anthropic?: string; openai?: string; gemini?: string; elevenlabs?: string };
  /** Any server that speaks the OpenAI chat format: Ollama, LM Studio, OpenRouter and the like. */
  custom?: { url: string; model: string; key?: string };
  models: Partial<Record<ModelSlot, string>>;
  /** Which provider writes effects and directs scenes, when more than one is set up. */
  text?: TextProvider;
}

const STORAGE_KEY = 'vibe-curator.ai';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const emptySettings = (): AiSettings => ({ keys: {}, models: {} });

export function loadSettings(store: Store): AiSettings {
  try {
    const parsed = JSON.parse(store.getItem(STORAGE_KEY) ?? 'null') as Partial<AiSettings> | null;
    if (!parsed || typeof parsed !== 'object') return emptySettings();
    return { ...emptySettings(), ...parsed, keys: { ...parsed.keys }, models: { ...parsed.models } };
  } catch {
    return emptySettings();
  }
}

export function saveSettings(store: Store, settings: AiSettings): void {
  store.setItem(STORAGE_KEY, JSON.stringify(settings));
}

export function forgetSettings(store: Store): void {
  store.removeItem(STORAGE_KEY);
}

/** Keys handed over for this session only (by the local plugin server, from the environment). Saved keys win. */
export function withSessionKeys(settings: AiSettings, session: AiSettings['keys']): AiSettings {
  return { ...settings, keys: { ...session, ...clean(settings.keys) } };
}

const clean = (keys: AiSettings['keys']) => Object.fromEntries(Object.entries(keys).filter(([, v]) => typeof v === 'string' && v.trim())) as AiSettings['keys'];

function textReady(settings: AiSettings, p: TextProvider): boolean {
  if (p === 'custom') return Boolean(settings.custom?.url.trim() && settings.custom.model.trim());
  return Boolean(settings.keys[p]?.trim());
}

export function capabilities(settings: AiSettings): { text: TextProvider | null; image: ImageProvider | null; music: MusicProvider | null } {
  const order: TextProvider[] = ['anthropic', 'openai', 'gemini', 'custom'];
  const text = settings.text && textReady(settings, settings.text) ? settings.text : order.find((p) => textReady(settings, p)) ?? null;
  const image = settings.keys.openai?.trim() ? 'openai' : settings.keys.gemini?.trim() ? 'gemini' : null;
  return { text, image, music: musicProviders(settings)[0] ?? null };
}

/** Music providers that are set up, cheapest first. The second is tried when the first fails. */
export function musicProviders(settings: AiSettings): MusicProvider[] {
  return (['gemini', 'elevenlabs'] as const).filter((p) => settings.keys[p]?.trim());
}

export function modelFor(settings: AiSettings, slot: ModelSlot): string {
  return settings.models[slot]?.trim() || DEFAULT_MODELS[slot];
}
