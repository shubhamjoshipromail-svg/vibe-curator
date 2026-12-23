/**
 * Create with AI: the controls and the work behind them.
 *
 * Everything here is optional. Nothing runs until a person adds a key of
 * their own (or points the page at a model on their own machine) and presses
 * a button. Calls go straight from this browser to the provider.
 */
import type { Scene, SceneEffect } from '@vibe-curator/engine';
import type { SceneResult } from '../api';
import { button, el, select } from '../ui';
import { DIRECTOR_SCHEMA, DIRECTOR_SYSTEM, planToPatch, type Plan } from './direct';
import { EFFECT_SCHEMA, TWEAK_SCHEMA, createEffect, createGeneratedScene, tweakGeneratedScene, type EffectResult, type GeneratedResult, type MakingStep } from './effect-gen';
import { buildScenePrompt } from '../prompt';
import { extractJson } from './json';
import {
  DEFAULT_MODELS, PROVIDER_NAMES, capabilities, forgetSettings, loadSettings, modelFor, musicProviders, saveSettings, withSessionKeys,
  type AiSettings, type ModelSlot, type TextProvider,
} from './keys';
import { MUSIC_BRIEF_SCHEMA, MUSIC_BRIEF_SYSTEM, instrumentalOnly, musicInput } from './media-gen';
import { buildImageCall, buildMusicCall, buildTextCall, readImage, readMusic, readText, send, sendForBlob, testKey, type Media } from './providers';

export interface AiHost {
  checkEffect(glsl: string): { ok: boolean; log: string };
  addEffect(effect: SceneEffect): SceneResult;
  checkGenerator(glsl: string): { ok: boolean; log: string };
  /** Run a generated scene off screen and return four frames of it in one picture, with what was measured. */
  lookAtGenerated(generator: { glsl: string; params: SceneEffect['params'] }): Promise<{ image: Media; notes: string }>;
  openGenerated(generated: { name: string; glsl: string; params: SceneEffect['params'] }): SceneResult;
  /** The open scene, or null when nothing is open. */
  scene(): Scene | null;
  /** The scene's colours, dark to light, as #rrggbb. */
  paletteHex(): string[];
  loadPicture(blob: Blob, name: string): Promise<SceneResult>;
  setMusic(blob: Blob, name: string): Promise<unknown>;
  patchScene(patch: unknown): SceneResult;
  /** The picture on screen before any effect, small enough to send. Null for a built-in animated scene. */
  sourcePicture(): Promise<Media | null>;
  /** How to ask the agent that opened this page, or null when no agent is connected. */
  agent(): ((text: string) => void) | null;
  /** Redraw the control panel after something changed. */
  rebuild(): void;
}

export interface Ai {
  available(): ReturnType<typeof capabilities>;
  /** Keys that came from the agent's environment, for this session only. */
  useSessionKeys(keys: AiSettings['keys']): void;
  openKeys(): void;
  openPicture(): void;
  /** Ask for a scene in words. `initial` fills in the description. */
  openScene(initial?: string): void;
  /** For a scene drawn by code: change it in words, and how it was made. */
  sceneFields(): Node[];
  /** The editor's "Create with AI" controls. */
  section(): Node[];
  generateEffect(prompt: string, change?: string): Promise<EffectResult>;
  generateImage(prompt: string, style?: string): Promise<SceneResult>;
  /** Write a whole animated picture as code. If a generated scene is open, `change` reworks it instead. */
  generateScene(prompt: string, change?: boolean): Promise<GeneratedResult>;
  /** Change the open generated scene a little: the model sends a few edits to its code, not a new scene. */
  tweakScene(prompt: string): Promise<GeneratedResult>;
  generateMusic(prompt: string): Promise<{ music: string; provider: string }>;
  directScene(hint?: string): Promise<{ rationale: string; living: number; ambience: string }>;
}

const STYLES = ['Cinematic digital art', 'Photograph', 'Painterly illustration', 'Anime background', 'Pixel art', 'Ink and wash'];
const KEY_FIELDS: Array<[keyof AiSettings['keys'], string, string]> = [
  ['anthropic', 'Claude (Anthropic)', 'Writes effects and directs scenes.'],
  ['openai', 'OpenAI', 'Writes effects, directs scenes and makes pictures.'],
  ['gemini', 'Gemini (Google)', 'Writes effects, directs scenes, and with billing on makes pictures and music.'],
  ['elevenlabs', 'ElevenLabs', 'Makes music.'],
];
const NEED_TEXT = 'Add a key for Claude, OpenAI or Gemini under Keys first, or point it at a model on your own machine.';
const base64ToBlob = (m: Media) => fetch(`data:${m.mime};base64,${m.base64}`).then((r) => r.blob());
const fileSafe = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'generated';

export function createAi(host: AiHost, store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): Ai {
  let saved = loadSettings(store);
  let session: AiSettings['keys'] = {};
  const settings = () => withSessionKeys(saved, session);
  const persist = () => saveSettings(store, saved);

  // One job at a time, with a line of status and a way to stop it.
  let busy: { label: string; stop: AbortController } | null = null;
  let status = '';
  let failed = false;
  /** How many times a model is shown its own scene. Each one is another request on the person's key. */
const REVIEW_ROUNDS = 2;
  /** The making of the last scene written here: each draft and what the model saw. Kept for this visit only. */
  let making: { prompt: string; name?: string; steps: MakingStep[] } | null = null;
  let onMaking: (() => void) | null = null;
const drafts = { effect: '', change: '', picture: '', style: STYLES[0], music: '', hint: '', scene: '', rework: '' };

  async function job<T>(label: string, work: (signal: AbortSignal, progress: (text: string) => void, done: (text: string) => void) => Promise<T>): Promise<T> {
    if (busy) throw new Error(`Still working on: ${busy.label}. Wait for it to finish, or stop it.`);
    busy = { label, stop: new AbortController() };
    status = `${label}…`;
    failed = false;
    host.rebuild();
    try {
      let said = '';
      const out = await work(busy.stop.signal, (text) => { status = text; host.rebuild(); }, (text) => { said = text; });
      status = said;
      return out;
    } catch (err) {
      status = err instanceof Error ? err.message : String(err);
      failed = true;
      throw err;
    } finally {
      busy = null;
      host.rebuild();
    }
  }

  async function ask(req: { system: string; user: string; schema: object; image?: Media; job?: 'scene' }, signal?: AbortSignal): Promise<string> {
    const s = settings();
    const provider = capabilities(s).text;
    if (!provider) throw new Error(NEED_TEXT);
    return readText(provider, await send(provider, buildTextCall(provider, s, req), signal));
  }

  // --- the four things it can make ---------------------------------------------
  const generateEffect: Ai['generateEffect'] = (prompt, change) => job('Writing the effect', async (signal, progress, done) => {
    if (!prompt.trim()) throw new Error('Describe the effect first.');
    const scene = host.scene();
    if (!scene) throw new Error('Open a picture first; the effect needs something to work on.');
    const previous = change ? scene.effects.find((e) => e.name === change) : undefined;
    if (change && !previous) throw new Error(`There is no effect called "${change}" in this scene.`);
    const result = await createEffect({ prompt: prompt.trim(), palette: host.paletteHex(), previous }, {
      ask: (system, user) => ask({ system, user, schema: EFFECT_SCHEMA }, signal),
      check: host.checkEffect,
      onAttempt: (n) => { if (n > 1) progress(`It did not compile. Asking for a fix (try ${n} of 3)…`); },
    });
    const added = host.addEffect(result.effect);
    if (!added.ok) throw new Error(added.errors.join('\n'));
    done(`Added "${result.effect.name}"${result.notes ? `: ${result.notes}` : '.'} Its sliders are under Effects.`);
    return result;
  });

  const generateScene: Ai['generateScene'] = (prompt, change) => job('Writing the scene', async (signal, progress, done) => {
    if (!prompt.trim()) throw new Error('Describe the scene first.');
    const open = host.scene();
    const previous = change && open?.source.kind === 'generated' && open.generator ? { name: open.source.ref, glsl: open.generator.glsl, params: open.generator.params } : undefined;
    making = { prompt: prompt.trim(), steps: [] };
    progress(previous ? 'Rewriting the scene…' : 'Writing the first draft…');
    const result = await createGeneratedScene({ prompt: prompt.trim(), previous }, {
      ask: (system, user, image) => ask({ system, user, schema: EFFECT_SCHEMA, job: 'scene', image }, signal),
      check: host.checkGenerator,
      onAttempt: (n) => { if (n > 1) progress(`It did not compile. Asking for a fix (try ${n} of 3)…`); },
      look: host.lookAtGenerated,
      rounds: REVIEW_ROUNDS,
      onReview: (n) => progress(`It is looking at draft ${n} and fixing what it sees (${n} of ${REVIEW_ROUNDS})…`),
      onStep: (step) => { making?.steps.push(step); onMaking?.(); },
    });
    const opened = host.openGenerated({ name: result.name, ...result.generator });
    if (!opened.ok) throw new Error(opened.errors.join('\n'));
    if (making) making.name = result.name;
    done(`${previous ? 'Reworked' : 'Made'} "${result.name}". What it fixed along the way is under "How it was made".`);
    return result;
  });

  const tweakScene: Ai['tweakScene'] = (prompt) => job('Changing the scene', async (signal, progress, done) => {
    if (!prompt.trim()) throw new Error('Say what to change first.');
    const open = host.scene();
    if (open?.source.kind !== 'generated' || !open.generator) throw new Error('Open a scene drawn by code first.');
    progress('Changing just that part…');
    const result = await tweakGeneratedScene({ prompt: prompt.trim(), previous: { name: open.source.ref, glsl: open.generator.glsl, params: open.generator.params } }, {
      ask: (system, user) => ask({ system, user, schema: TWEAK_SCHEMA, job: 'scene' }, signal),
      check: host.checkGenerator,
      onAttempt: (n) => { if (n > 1) progress(`That edit did not fit. Asking again (try ${n} of 3)…`); },
    });
    const opened = host.openGenerated({ name: result.name, ...result.generator });
    if (!opened.ok) throw new Error(opened.errors.join('\n'));
    drafts.rework = '';
    done(result.notes || 'Changed.');
    return result;
  });

  const generateImage: Ai['generateImage'] = (prompt, style) => job('Making the picture', async (signal) => {
    if (!prompt.trim()) throw new Error('Describe the picture first.');
    const s = settings();
    const provider = capabilities(s).image;
    if (!provider) throw new Error('Add an OpenAI or Gemini key under Keys first. Pictures need one of those.');
    const media = readImage(provider, await send(provider, buildImageCall(provider, s, prompt.trim(), style), signal));
    return host.loadPicture(await base64ToBlob(media), `${fileSafe(prompt)}.${media.mime.split('/')[1] ?? 'png'}`);
  });

  const generateMusic: Ai['generateMusic'] = (prompt) => job('Making the music', async (signal, progress, done) => {
    if (!prompt.trim()) throw new Error('Describe the music first.');
    if (!host.scene()) throw new Error('Open a picture first, then add music to it.');
    const s = settings();
    const providers = musicProviders(s);
    if (!providers.length) throw new Error('Add a Gemini or ElevenLabs key under Keys first. Music needs one of those.');
    // A text model, when there is one, turns "like <artist>" into a description of the sound itself.
    let brief = prompt.trim();
    if (capabilities(s).text) {
      try {
        const parsed = extractJson(await ask({ system: MUSIC_BRIEF_SYSTEM, user: brief, schema: MUSIC_BRIEF_SCHEMA }, signal)) as { prompt?: unknown };
        if (typeof parsed.prompt === 'string' && parsed.prompt.trim()) brief = parsed.prompt.trim();
      } catch (err) { if (signal.aborted) throw err; /* the plain request still works */ }
    }
    let last: unknown;
    for (const provider of providers) {
      try {
        if (provider !== providers[0]) progress(`${PROVIDER_NAMES.gemini} could not do it. Trying ElevenLabs…`);
        const instrumental = instrumentalOnly(prompt);
        const blob = provider === 'elevenlabs'
          ? await sendForBlob(provider, buildMusicCall(provider, s, brief, instrumental), signal)
          : await base64ToBlob(readMusic(await send(provider, buildMusicCall(provider, s, musicInput(brief), instrumental), signal)));
        const name = `${fileSafe(prompt)}.${blob.type.includes('wav') ? 'wav' : 'mp3'}`;
        await host.setMusic(blob, name);
        done('Music added. Press Start sound under Sound to hear it.');
        return { music: name, provider };
      } catch (err) {
        if (signal.aborted) throw err;
        last = err;
      }
    }
    throw last;
  });

  const directScene: Ai['directScene'] = (hint) => job('Looking at the picture', async (signal, _progress, done) => {
    const scene = host.scene();
    const picture = scene ? await host.sourcePicture() : null;
    if (!scene || !picture) throw new Error('This needs a picture or clip of your own. Built-in animated scenes already move.');
    const answer = await ask({ system: DIRECTOR_SYSTEM, user: hint?.trim() ? `What the person wants: ${hint.trim()}` : 'Bring this picture gently to life.', schema: DIRECTOR_SCHEMA, image: picture }, signal);
    const plan = extractJson(answer) as Plan;
    const patch = planToPatch(plan, scene);
    const result = host.patchScene(patch);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    const count = patch.living?.length ?? 0;
    done(`${String(plan.rationale ?? '')} Placed ${count} living effect${count === 1 ? '' : 's'}; ambience: ${patch.audio?.ambience.kind ?? 'none'}.`);
    return { rationale: String(plan.rationale ?? ''), living: patch.living?.length ?? 0, ambience: patch.audio?.ambience.kind ?? 'none' };
  });

  // --- keys --------------------------------------------------------------------
  const dialog = el('dialog', { class: 'ai-dialog' });
  document.body.append(dialog);
  dialog.addEventListener('close', () => host.rebuild());

  function openKeys() {
    const rows = KEY_FIELDS.map(([id, label, what]) => {
      const fromAgent = Boolean(session[id]) && !saved.keys[id]?.trim();
      const input = el('input', { type: 'password', autocomplete: 'off', spellcheck: false, value: saved.keys[id] ?? '', placeholder: fromAgent ? 'Provided by your agent for this session' : 'Paste your key' });
      input.setAttribute('aria-label', `${label} key`);
      const result = el('span', { class: 'sub' });
      input.addEventListener('input', () => { saved.keys[id] = input.value.trim() || undefined; persist(); result.textContent = ''; });
      const test = button('Test', async () => {
        if (id === 'elevenlabs') { result.textContent = 'Saved. It is checked the first time you make music.'; return; }
        result.textContent = 'Checking…';
        try { result.textContent = `Works. ${(await testKey(id, settings())).length} models available.`; }
        catch (err) { result.textContent = err instanceof Error ? err.message : String(err); }
      });
      return el('div', { class: 'field' }, [el('span', { class: 'field-head' }, [label, el('span', { textContent: what })]), el('div', { class: 'row nowrap' }, [input, test]), result]);
    });

    const custom = saved.custom ?? { url: '', model: '', key: '' };
    const customInput = (key: 'url' | 'model' | 'key', placeholder: string, type = 'text') => {
      const input = el('input', { type, autocomplete: 'off', spellcheck: false, value: custom[key] ?? '', placeholder });
      input.addEventListener('input', () => { custom[key] = input.value.trim(); saved.custom = custom.url || custom.model ? custom : undefined; persist(); });
      return input;
    };
    const customResult = el('span', { class: 'sub' });
    const customBlock = el('details', {}, [
      el('summary', { textContent: 'Use a model on your own machine, or another service' }),
      el('p', { class: 'sub', textContent: 'Anything that speaks the OpenAI chat format works: Ollama, LM Studio, OpenRouter and others. A local model needs no key and costs nothing. It writes effects and directs scenes; pictures and music still need a provider above.' }),
      customInput('url', 'Address, for example http://localhost:11434/v1'),
      customInput('model', 'Model name, for example qwen2.5-coder'),
      customInput('key', 'Key, if the service needs one', 'password'),
      el('div', { class: 'row' }, [button('Test', async () => {
        customResult.textContent = 'Checking…';
        try { customResult.textContent = `Reached it. ${(await testKey('custom', settings())).length} models available.`; }
        catch (err) { customResult.textContent = err instanceof Error ? err.message : String(err); }
      }), customResult]),
    ]);

    const s = settings();
    const ready = (['anthropic', 'openai', 'gemini', 'custom'] as TextProvider[]).filter((p) => (p === 'custom' ? Boolean(s.custom?.url && s.custom.model) : Boolean(s.keys[p])));
    const chooser = ready.length > 1
      ? [select('Write effects and direct scenes with', ready.map((p) => ({ value: p, label: PROVIDER_NAMES[p] })), capabilities(s).text ?? ready[0], (v) => { saved.text = v as TextProvider; persist(); })]
      : [];

    const models = el('details', {}, [
      el('summary', { textContent: 'Models' }),
      el('p', { class: 'sub', textContent: 'Providers rename and retire models. If one stops working, type its replacement here. Leave a box empty to use the default.' }),
      ...(Object.keys(DEFAULT_MODELS) as ModelSlot[]).map((slot) => {
        const input = el('input', { type: 'text', spellcheck: false, value: saved.models[slot] ?? '', placeholder: DEFAULT_MODELS[slot] });
        input.addEventListener('input', () => { saved.models[slot] = input.value.trim() || undefined; persist(); });
        return el('label', { class: 'field' }, [el('span', { class: 'field-head' }, [slot.replace('.', ' · ')]), input]);
      }),
    ]);

    dialog.replaceChildren(
      el('h1', { textContent: 'Keys' }),
      el('p', { class: 'sub', textContent: 'Optional. Everything else in Vibe Curator works without them. With a key of your own, the page can write effects, make pictures and music, and bring a still to life from a description. You pay the provider directly; there is no Vibe Curator account.' }),
      el('p', { class: 'sub', textContent: 'A key is kept in this browser on this device and is sent only to the provider it belongs to. Anyone who can use this browser profile could read it, so prefer a key with a spending limit.' }),
      ...rows,
      customBlock,
      ...chooser,
      models,
      el('div', { class: 'row end' }, [
        button('Forget every key', () => { forgetSettings(store); saved = loadSettings(store); openKeys(); }),
        button('Done', () => dialog.close(), 'primary'),
      ]),
    );
    if (!dialog.open) dialog.showModal();
  }

  function openPicture() {
    const text = el('textarea', { rows: 4, value: drafts.picture, placeholder: 'A lantern-lit koi pond at dusk, seen from above' });
    text.setAttribute('aria-label', 'Describe the picture');
    text.addEventListener('input', () => { drafts.picture = text.value; });
    const note = el('p', { class: 'notice' });
    const can = capabilities(settings()).image;
    const agent = host.agent();
    const make: HTMLButtonElement = button('Make the picture', async () => {
      make.disabled = true;
      note.textContent = 'Making the picture. This takes about fifteen seconds…';
      try { await generateImage(drafts.picture, drafts.style); dialog.close(); }
      catch (err) { note.textContent = err instanceof Error ? err.message : String(err); make.disabled = false; }
    }, 'primary');
    dialog.replaceChildren(
      el('h1', { textContent: 'Describe a picture' }),
      el('p', { class: 'sub', textContent: can ? `Made by ${can === 'openai' ? 'OpenAI' : 'Gemini'} with your key (${modelFor(settings(), `${can}.image`)}). Costs you about a cent.` : agent ? 'Your agent makes it with its own image tool if it has one (Codex, ChatGPT and Antigravity do), or draws it as code. No key needed.' : 'Your coding agent can make this with no key: open the studio from it. Or add an OpenAI or Gemini key of your own.' }),
      text,
      select('Style', STYLES.map((s) => ({ value: s, label: s })), drafts.style, (v) => { drafts.style = v; }),
      note,
      el('div', { class: 'row end' }, can ? [button('Cancel', () => dialog.close()), make] : [button('Cancel', () => dialog.close()), agent ? button('Ask my agent', () => { if (!drafts.picture.trim()) { note.textContent = 'Describe the picture first.'; return; } agent(`Make this picture with your own image tool if you have one (otherwise draw it as code), open it here and bring it to life: ${drafts.picture}. Style: ${drafts.style}.`); dialog.close(); }, 'primary') : button('Add a key', openKeys, 'primary')]),
    );
    if (!dialog.open) dialog.showModal();
    text.focus();
  }

  /** The making of a scene, as a short timeline: every draft, the frames the model was shown, and what it said. */
  function makingView(): HTMLElement {
    const m = making;
    if (!m) return el('div', {});
    const rows: Node[] = [el('p', { class: 'making-ask', textContent: `“${m.prompt}”` })];
    for (const step of m.steps) {
      if (step.kind === 'draft') {
        rows.push(el('div', { class: 'making-step' }, [
          el('strong', { textContent: step.number === 1 ? 'Draft 1 written' : `Draft ${step.number}: it fixed what it saw` }),
          ...(step.notes ? [el('p', { class: 'sub', textContent: step.notes })] : []),
        ]));
      } else {
        const img = el('img', { class: 'making-frames', alt: `Four moments of draft ${step.number}`, src: `data:${step.image.mime};base64,${step.image.base64}` });
        rows.push(el('div', { class: 'making-step' }, [img, el('p', { class: 'sub', textContent: `Draft ${step.number} at four moments, up to a minute in. This is what the model is shown.` })]));
      }
    }
    return el('div', { class: 'making' }, rows);
  }

  const copyTo = async (target: HTMLButtonElement, text: string) => {
    const original = target.textContent;
    try { await navigator.clipboard.writeText(text); target.textContent = 'Copied. Paste it to your agent'; }
    catch { target.textContent = 'Copy was blocked'; }
    setTimeout(() => { target.textContent = original; }, 2200);
  };

  function openScene(initial?: string) {
    if (initial !== undefined && initial.trim()) drafts.scene = initial;
    const agent = host.agent();
    if (agent && initial?.trim() && !capabilities(settings()).text) { agent(`Draw this scene: ${drafts.scene}`); return; }
    const text = el('textarea', { rows: 4, value: drafts.scene, placeholder: 'Three koi circling slowly in a dark pond, lily pads drifting above them' });
    text.setAttribute('aria-label', 'Describe the scene');
    text.addEventListener('input', () => { drafts.scene = text.value; });
    const note = el('p', { class: 'notice' });
    const can = capabilities(settings()).text;
    const progressLine = el('p', { class: 'sub ai-status' });
    progressLine.setAttribute('role', 'status');
    const body = el('div', { class: 'making-body' });
    const stop = button('Stop', () => busy?.stop.abort());
    let drawn = -1;
    const showMaking = () => {
      progressLine.textContent = status;
      const steps = making?.steps.length ?? 0;
      if (steps === drawn) return; // only the status line changed
      drawn = steps;
      body.replaceChildren(makingView(), progressLine, el('div', { class: 'row end' }, [stop]));
      stop.scrollIntoView({ block: 'nearest' });
    };
    const start = async () => {
      if (!drafts.scene.trim()) { note.textContent = 'Describe the scene first.'; return; }
      dialog.classList.add('wide');
      onMaking = showMaking;
      const tick = setInterval(showMaking, 1500); // the status line changes between steps too
      try {
        const run = generateScene(drafts.scene);
        showMaking();
        await run;
        dialog.close();
      } catch (err) {
        draw();
        note.textContent = err instanceof Error && err.name === 'AbortError' ? 'Stopped.' : err instanceof Error ? err.message : String(err);
      } finally { clearInterval(tick); onMaking = null; dialog.classList.remove('wide'); }
    };
    const copyPrompt: HTMLButtonElement = button(can ? 'Copy a prompt for my own agent instead' : 'Copy the prompt for my agent', () => {
      if (!drafts.scene.trim()) { note.textContent = 'Describe the scene first.'; return; }
      void copyTo(copyPrompt, buildScenePrompt(drafts.scene));
    }, can ? 'link' : 'primary');
    const draw = () => body.replaceChildren(
      text,
      note,
      ...(can ? [
        el('p', { class: 'sub', textContent: `${PROVIDER_NAMES[can]} writes the picture as code, is shown its own frames, and fixes what it sees, twice. You watch each draft arrive. It takes about four minutes and is paid for on your key.` }),
        el('div', { class: 'row end' }, [button('Cancel', () => dialog.close()), button(`Draw it with ${PROVIDER_NAMES[can]}`, () => void start(), 'primary')]),
        el('div', { class: 'row end' }, [copyPrompt]),
      ] : agent ? [
        el('div', { class: 'row end' }, [button('Cancel', () => dialog.close()), button('Ask my agent', () => { if (!drafts.scene.trim()) { note.textContent = 'Describe the scene first.'; return; } agent(`Draw this scene: ${drafts.scene}`); dialog.close(); }, 'primary')]),
      ] : [
        el('h3', { textContent: 'With the coding agent you already have. No key, nothing extra to pay.' }),
        el('p', { class: 'sub', textContent: 'Claude Code, Codex, Cursor or a local model can draw it using the Vibe Curator plugin: it writes the scene, looks at a screenshot and corrects itself. Add the plugin once (the README has one line for each agent), then paste this prompt to it.' }),
        el('div', { class: 'row' }, [copyPrompt]),
        el('h3', { textContent: 'Or right here, with a key of your own' }),
        el('p', { class: 'sub', textContent: 'Add a Claude, OpenAI or Gemini key, or point the page at a model on your machine, and watch it being drawn in this window.' }),
        el('div', { class: 'row end' }, [button('Cancel', () => dialog.close()), button('Add a key', openKeys)]),
      ]),
    );
    dialog.classList.remove('wide');
    dialog.replaceChildren(
      el('h1', { textContent: 'Describe a scene' }),
      el('p', { class: 'sub', textContent: 'A model draws the whole picture as code that runs live. No photo is involved, and the result is yours to change, play and use as your new tab.' }),
      body,
    );
    draw();
    if (!dialog.open) dialog.showModal();
    text.focus();
  }

  function sceneFields(): Node[] {
    const scene = host.scene();
    if (scene?.source.kind !== 'generated') return [];
    const can = capabilities(settings()).text;
    const out: Node[] = [el('h3', { textContent: 'Change it in words' })];
    if (can) {
      const go = button('Change just that', run(() => tweakScene(drafts.rework)), 'primary');
      const redo = button('Redraw the whole scene', run(() => generateScene(drafts.rework, true)));
      go.title = `${PROVIDER_NAMES[can]} edits the part you name and leaves the rest. A few seconds.`;
      redo.title = 'Writes it again from the start and reviews it twice. A few minutes.';
      go.disabled = redo.disabled = Boolean(busy);
      out.push(area('rework', 'What to change', 'Make the glows smaller. Warmer lights. Slow the water down.'), el('div', { class: 'row' }, [go, redo, ...(busy ? [button('Stop', () => busy?.stop.abort())] : [])]));
      const line = el('p', { class: failed ? 'notice' : 'sub ai-status', textContent: status });
      line.setAttribute('role', 'status');
      out.push(line);
    } else if (host.agent()) {
      out.pop(); // the box at the top of the panel does this
    } else {
      out.push(el('p', { class: 'sub', textContent: 'Tell your agent what to change and it edits just that part. Or add a key and type the change here.' }), button('Add a key', openKeys));
    }
    if (making && making.steps.length && (busy || making.name === scene.source.ref)) {
      const how = el('details', { class: 'making-fold' }, [el('summary', { textContent: busy ? 'Watch it being made' : 'How it was made' }), makingView()]);
      how.open = Boolean(busy);
      out.push(how);
    }
    return out;
  }

  // --- the editor's section ------------------------------------------------------
  function area(key: 'effect' | 'music' | 'hint' | 'rework', label: string, placeholder: string, rows = 2) {
    const input = el('textarea', { rows, value: drafts[key], placeholder, class: 'prose' });
    input.setAttribute('aria-label', label);
    input.addEventListener('input', () => { drafts[key] = input.value; });
    return input;
  }
  const run = (work: () => Promise<unknown>) => () => { void work().catch(() => { /* shown in the status line */ }); };

  function section(): Node[] {
    const can = capabilities(settings());
    const scene = host.scene();
    const out: Node[] = [];
    const line = el('p', { class: failed ? 'notice' : 'sub ai-status', textContent: status });
    line.setAttribute('role', 'status');
    if (!can.text && !can.image && !can.music && host.agent()) {
      return [
        el('p', { class: 'sub', textContent: 'Ask your agent in the box at the top. It can write effects, bring a picture to life and draw whole scenes, with no key.' }),
        el('div', { class: 'row' }, [button('Describe a scene…', () => openScene()), button('Describe a picture…', openPicture)]),
        button('Use a key of my own instead', openKeys, 'link'),
      ];
    }
    if (!can.text && !can.image && !can.music) {
      return [
        el('p', { class: 'sub', textContent: 'Describe an effect, a picture or music and have it made for you, using a key of your own or a model on your own machine. Optional. An agent connected through the plugin can already write effects and place living effects itself, with no key.' }),
        button('Add a key', openKeys, 'primary'),
      ];
    }
    const off = Boolean(busy);
    const act = (label: string, work: () => Promise<unknown>, enabled: boolean) => {
      const b = button(label, run(work));
      b.disabled = off || !enabled;
      return b;
    };

    const mine = (scene?.effects ?? []).map((e) => e.name);
    if (drafts.change && !mine.includes(drafts.change)) drafts.change = '';
    out.push(
      el('h3', { textContent: 'An effect' }),
      area('effect', 'Describe the effect', 'Slow drifting scanlines with a soft glow that pulses with the music'),
      select('', [{ value: '', label: 'Make a new effect' }, ...mine.map((n) => ({ value: n, label: `Change "${n}"` }))], drafts.change, (v) => { drafts.change = v; }),
      act(can.text ? `Write it with ${PROVIDER_NAMES[can.text]}` : 'Needs a key that can write', () => generateEffect(drafts.effect, drafts.change || undefined), Boolean(can.text)),
      el('h3', { textContent: 'Life in this picture' }),
      el('p', { class: 'sub', textContent: 'A model looks at the picture and places rain, flame sway and flicker where they belong, and picks an ambience.' }),
      area('hint', 'Anything it should know', 'Optional: make it a stormy night', 1),
      act('Bring it to life', () => directScene(drafts.hint), Boolean(can.text) && (scene?.source.kind === 'image' || scene?.source.kind === 'video')),
      el('h3', { textContent: 'Music' }),
      area('music', 'Describe the music', 'Slow warm piano for a rainy evening'),
      act(can.music ? 'Make 30 seconds of music' : 'Needs a Gemini or ElevenLabs key', () => generateMusic(drafts.music), Boolean(can.music)),
      el('h3', { textContent: 'Something new' }),
      act(can.text ? 'Describe a living scene…' : 'Needs a key that can write', async () => openScene(), Boolean(can.text)),
      act(can.image ? 'Describe a picture…' : 'Needs an OpenAI or Gemini key', async () => openPicture(), Boolean(can.image)),
      line,
      el('div', { class: 'row' }, [
        ...(busy ? [button('Stop', () => busy?.stop.abort())] : []),
        button('Keys', openKeys, 'link'),
      ]),
    );
    return out;
  }

  return {
    available: () => capabilities(settings()),
    useSessionKeys(keys) { session = keys; host.rebuild(); },
    openKeys, openPicture, openScene, sceneFields, section, generateEffect, generateScene, tweakScene, generateImage, generateMusic, directScene,
  };
}
