import {
  AMBIENCE_KINDS, BUILTIN_EFFECTS, DEFAULT_AUDIO, DEFAULT_FEEL, DITHER_MODES, EFFECT_CONTRACT, SCENE_CONTRACT, FEEL_KEYS, FRAME_RATE, LIVING_KINDS,
  PRESET_PALETTES, PROCEDURAL_SOURCES, TREATMENT_KINDS, buildHtml, createRuntime, defaultScene, loopSeconds, patchScene,
  recordVideo, renderGif, resolvePalette, runSelfTest, validateScene,
  type DitherMode, type LivingEffect, type Runtime, type Scene, type SceneBundle, type SceneEffect, type Treatment, rgbToHex,
} from '@vibe-curator/engine';
import { connectAgent, type AgentLine } from './agent';
import { frameStats, statNotes, type Frame } from './ai/review';
import { createAi, type Ai } from './ai/studio';
import type { PageApi, SceneResult } from './api';
import type { GalleryItem } from './gallery';
import playerSource from './generated/player.txt?raw';
import { createHome, type HomeActions } from './home';
import { autoTags, library, newId, uniqueName, type Project } from './library';
import { LOOKS, isLookTone, lookWorn } from './looks';
import { buildAgentPrompt } from './prompt';
import { EXTENSION_URL, extensionIds, sendToNewTab } from './newtab';
import { bringToLife } from './alive';
import { liftFor, meanLight, needsLight, probeScene } from './light';
import { recordClip } from './clip';
import { applyEdits, findColours, findNumbers, setColour, setNumber } from './knobs';
import {
  UNSUPPORTED_MESSAGE, blobToDataUrl, containSize, createSourceSlot, dataUrlToBlob, kindOfFile, loadSource,
  parseHexList, parsePastedEffect, type LoadedSource,
} from './source';
import { button, downloadBlob, el, select, slider } from './ui';
import './style.css';

const app = document.getElementById('app')!;

async function selfTest() {
  try {
    const rows = await runSelfTest();
    const pass = rows.every((r) => r.ok);
    (window as unknown as { __selftest: unknown }).__selftest = rows;
    document.title = pass ? 'selftest: pass' : 'selftest: fail';
    const table = el('table', { class: 'selftest' });
    for (const r of rows) {
      const tr = table.insertRow();
      tr.insertCell().textContent = r.ok ? 'ok' : 'FAIL';
      tr.insertCell().textContent = r.name;
      tr.insertCell().textContent = r.detail;
    }
    app.replaceChildren(table);
  } catch (err) {
    document.title = 'selftest: fail';
    app.textContent = err instanceof Error ? err.message : String(err);
  }
}


const DITHER_LABELS: Array<{ value: DitherMode; label: string }> = [
  { value: 'bayer2', label: 'Bayer 2×2' },
  { value: 'bayer4', label: 'Bayer 4×4' },
  { value: 'bayer8', label: 'Bayer 8×8' },
  { value: 'blue-noise', label: 'Blue noise' },
  { value: 'halftone', label: 'Halftone dots' },
  { value: 'floyd-steinberg', label: 'Floyd-Steinberg' },
  { value: 'atkinson', label: 'Atkinson' },
  { value: 'none', label: 'No pattern' },
];

const PALETTE_LABELS: Record<string, string> = {
  'mono': 'Black and white',
  'ink-paper': 'Ink on paper',
  'greys4': 'Four greys',
  'moss4': 'Moss, 4 colours',
  'ember4': 'Ember, 4 colours',
  'dusk8': 'Dusk, 8 colours',
};


const FEEL_LABELS: Record<(typeof FEEL_KEYS)[number], [string, string, string]> = {
  mood: ['Mood', 'cool', 'warm'], motion: ['Motion', 'still', 'alive'], depth: ['Depth', 'flat', 'deep'],
  glow: ['Glow', 'dim', 'radiant'], atmosphere: ['Atmosphere', 'clear', 'hazy'], intensity: ['Intensity', 'subtle', 'bold'],
};
const TREATMENT_LABELS: Record<Treatment['kind'], [string, string]> = {
  'motion-cells': ['Motion cells', 'Cells of light appear where the picture moves, then fade.'],
  'edge-echo': ['Edge echo', 'A glowing trace follows edges and anything that changes.'],
  'tracked-grid': ['Tracked grid', 'Pluses, squares and pixels follow the subject and its movement.'],
};
const LIVING_LABELS: Record<LivingEffect['kind'], [string, string]> = {
  'rain': ['Rain', 'Falling streaks inside the area you choose.'],
  'fire': ['Flame sway', 'Makes the picture\'s own flame or candle flicker sideways.'],
  'light-flicker': ['Light flicker', 'A warm pulsing glow around a lamp or fire.'],
};
const AMBIENCE_LABELS: Record<string, string> = { none: 'None', rain: 'Rain', wind: 'Wind', fire: 'Fire', room: 'Quiet room', water: 'Water' };
const BUILTIN_NAMES: Record<string, string> = { 'living-koi': 'Koi pond', 'drifting-cloud': 'Drifting clouds', 'blooming-flower': 'Blooming flower' };

type View = 'home' | 'edit' | 'play';
interface Music { name: string; blob: Blob; url: string }

/** Add the built-in effects a scene does not list yet, switched off, so the panel can offer them. */
function withBuiltins(scene: Scene): Scene {
  const next = structuredClone(scene);
  for (const e of BUILTIN_EFFECTS) {
    if (next.effects.length >= 16) break;
    if (!next.effects.some((x) => x.name === e.name)) next.effects.push(structuredClone(e));
  }
  return next;
}

function fold(title: string, children: Node[], open = false, note = ''): HTMLDetailsElement {
  const d = el('details', { open });
  d.dataset.section = title;
  d.append(el('summary', {}, [title, ...(note ? [el('span', { class: 'fold-note', textContent: note })] : [])]), ...children);
  return d;
}

function studio() {
  const canvas = el('canvas');
  const stageEl = el('main', { class: 'stage' }, [canvas]);
  const panel = el('aside', { class: 'panel' });
  const homeEl = el('div', { class: 'home' });
  const chrome = el('div', { class: 'play-chrome' });
  const errors = el('div', { class: 'errors' });
  errors.setAttribute('role', 'status');
  app.replaceChildren(panel, stageEl, homeEl);
  stageEl.append(chrome);

  let runtime: Runtime;
  try {
    runtime = createRuntime(canvas);
  } catch (err) {
    app.replaceChildren(el('p', { class: 'fatal', textContent: err instanceof Error ? err.message : String(err) }));
    return;
  }

  let scene: Scene = withBuiltins(defaultScene({ kind: 'image', ref: '' }));
  let customColors = '#0d0b1e, #5a2d82, #f26a5b, #fde9b8';
  let hasSource = false;
  let lastErrors: string[] = [];
  let activeLook = LOOKS[0].id;
  let paletteChoice = 'mono';
  let view: View = 'home';
  let music: Music | null = null;
  let project: { id: string; createdAt: number; folder?: string } | null = null;
  let name = 'Untitled scene';
  let dirty = false;
  let drawRegionFor: number | null = null;
  const openSections = new Set<string>(['This scene', 'Look', 'Use it']);
  // The code a generated scene had when it was opened, so any amount of editing can be undone in one press.
  let firstCode: { ref: string; glsl: string } | null = null;
  let codeOpen = false;
  // The sentence the open scene was drawn from, when it is known. It is the caption of a shared clip.
  let madeFrom = '';
  const agentStatus = el('p', { class: 'agent-status' });
  // The agent that opened this page, when there is one. The person can talk to it from here; no key is involved.
  let agent: AgentLine | null = null;
  let edits = 0, kept = 0;
  const agentBox = el('div', { class: 'agent-box' });
  const agentNote = el('p', { class: 'sub' });
  agentNote.setAttribute('role', 'status');
  async function askAgent(text: string): Promise<void> {
    if (!agent || !text.trim()) return;
    try {
      agentNote.textContent = (await agent.ask(text)) ? 'Your agent has it. Watch the picture.' : 'Kept for your agent. It is not looking here right now, so say "check the studio" in the chat.';
    } catch (err) { agentNote.textContent = err instanceof Error ? err.message : String(err); }
  }
  function drawAgentBox() {
    const words = el('textarea', { rows: 2, class: 'prose', placeholder: 'Make the light warmer. Add fog. Draw a lighthouse in a storm.' });
    words.setAttribute('aria-label', 'Ask your agent');
    const go = () => { const t = words.value; if (!t.trim()) return; words.value = ''; void askAgent(t); };
    words.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } });
    agentBox.replaceChildren(el('h3', { textContent: 'Ask your agent' }), words, el('div', { class: 'row end' }, [button('Send', go, 'primary')]), agentNote);
  }
  // Eight bars that move with the sound, so it is plain when effects have something to react to.
  const meter = el('div', { class: 'meter' }, Array.from({ length: 8 }, () => el('span')));
  meter.setAttribute('aria-hidden', 'true');
  const choiceOf = (p: Scene['palette']) => (p.kind === 'preset' ? p.name : p.kind);
  const slot = createSourceSlot<LoadedSource>();
  let sampleBlob: Promise<Blob> | null = null;
  const getSample = () => (sampleBlob ??= fetch('./sample.jpg').then((r) => r.blob()));

  /** Apply a change. A scene the engine refuses is reported and the last good one keeps rendering. */
  function apply(next: Scene): boolean {
    const result = runtime.setScene(next);
    if (result.ok) {
      scene = next;
      dirty = true;
      edits++;
      errors.replaceChildren();
      return true;
    }
    lastErrors = result.errors;
    errors.replaceChildren(...result.errors.map((e) => el('p', { textContent: e })));
    return false;
  }

  /** Put a look on, giving a dark picture the light a two-colour look needs, and taking it back for any other look. */
  let lift: Scene['tone'] | null = null;
  function wear(look: (typeof LOOKS)[number], on: Scene): Scene {
    const lifted = isLookTone(on.tone) || (lift && JSON.stringify(on.tone) === JSON.stringify(lift));
    const next = look.apply(lifted ? { ...on, tone: { brightness: 0, contrast: 0 } } : on);
    lift = null;
    if (!needsLight(next) || !runtime.setScene(probeScene(next)).ok) return next;
    runtime.render(performance.now() / 1000);
    lift = liftFor(meanLight(runtime.renderer.readGrid()), resolvePalette(next.palette).length);
    return lift ? { ...next, tone: { ...lift } } : next;
  }

  function change(mutate: (draft: Scene) => void, rebuild = false) {
    const draft = structuredClone(scene);
    mutate(draft);
    apply(draft);
    if (rebuild) buildPanel();
  }

  function flash(target: HTMLButtonElement, text: string) {
    const original = target.textContent;
    target.textContent = text;
    setTimeout(() => { target.textContent = original; }, 1400);
  }

  async function copy(target: HTMLButtonElement, text: string) {
    try { await navigator.clipboard.writeText(text); flash(target, 'Copied'); }
    catch { flash(target, 'Copy was blocked'); }
  }

  const say = (message: string) => errors.replaceChildren(el('p', { textContent: message }));
  const num = (v: number, digits = 2) => v.toFixed(digits);
  const unit = (label: string, value: number, set: (s: Scene, v: number) => void, min = 0, max = 1, step = 0.01) =>
    slider(label, { min, max, step, value, format: (v) => num(v, step >= 1 ? 0 : 2) }, (v) => change((s) => set(s, v)));

  // --- the panel ---------------------------------------------------------------
  function buildPanel() {
    const d = scene.dither, m = scene.motion;

    const looks = el('div', { class: 'looks' }, LOOKS.map((look) => {
      const b = button(look.label, () => {
        activeLook = look.id;
        if (apply(wear(look, scene))) paletteChoice = choiceOf(scene.palette);
        buildPanel();
      }, look.id === activeLook ? 'look active' : 'look');
      b.title = look.help;
      return b;
    }));

    const feel = scene.feel;
    const feelFields: Node[] = feel
      ? [
        ...FEEL_KEYS.map((key) => {
          const [label, low, high] = FEEL_LABELS[key];
          const field = unit(label, feel[key], (s, v) => { s.feel = { ...(s.feel ?? DEFAULT_FEEL), [key]: v }; });
          field.append(el('span', { class: 'ends' }, [el('span', { textContent: low }), el('span', { textContent: high })]));
          return field;
        }),
        button('Switch feel off', () => change((s) => { delete s.feel; }, true)),
      ]
      : [el('p', { class: 'sub', textContent: 'Six controls named for a feeling: warmer, deeper, hazier, more alive.' }),
        button('Use feel controls', () => change((s) => { s.feel = { ...DEFAULT_FEEL }; }, true))];

    const tone = scene.tone ?? { brightness: 0, contrast: 0 };
    const toneFields: Node[] = [
      unit('Brightness', tone.brightness, (s, v) => { s.tone = { ...(s.tone ?? tone), brightness: v }; }, -1, 1),
      unit('Contrast', tone.contrast, (s, v) => { s.tone = { ...(s.tone ?? tone), contrast: v }; }, -1, 1),
    ];

    const ditherFields: Node[] = [
      select('Pattern', DITHER_LABELS, d.mode, (v) => change((s) => { s.dither.mode = v as DitherMode; }, true)),
      slider('Pixel size', { min: 64, max: 1024, step: 1, value: d.grid, format: (v) => `${v} wide` }, (v) => change((s) => { s.dither.grid = v; })),
      unit('Strength', d.strength, (s, v) => { s.dither.strength = v; }),
      unit('Grain motion', d.animate, (s, v) => { s.dither.animate = v; }),
    ];
    if (d.mode === 'halftone') {
      ditherFields.push(
        slider('Dot size', { min: 2, max: 32, step: 0.5, value: d.cell, format: (v) => v.toFixed(1) }, (v) => change((s) => { s.dither.cell = v; })),
        slider('Dot angle', { min: 0, max: 180, step: 1, value: d.angle, format: (v) => `${v}°` }, (v) => change((s) => { s.dither.angle = v; })),
      );
    }

    const paletteFields: Node[] = [
      select('Colours', [
        ...Object.keys(PRESET_PALETTES).map((n) => ({ value: n, label: PALETTE_LABELS[n] ?? n })),
        { value: 'auto', label: 'Own colours, from the picture' },
        { value: 'custom', label: 'Custom' },
      ], paletteChoice, (v) => {
        paletteChoice = v;
        change((s) => {
          if (v === 'auto') s.palette = { kind: 'auto', count: 8 };
          else if (v === 'custom') s.palette = { kind: 'custom', colors: parseHexList(customColors) };
          else s.palette = { kind: 'preset', name: v };
        }, true);
      }),
    ];
    if (scene.palette.kind === 'auto') {
      paletteFields.push(slider('How many', { min: 2, max: 16, step: 1, value: scene.palette.count }, (v) => change((s) => { s.palette = { kind: 'auto', count: v }; })));
    }
    if (paletteChoice === 'custom') {
      if (scene.palette.kind === 'custom') customColors = scene.palette.colors.join(', ');
      const input = el('input', { type: 'text', value: customColors, spellcheck: false });
      input.setAttribute('aria-label', 'Custom colours, as #rrggbb separated by commas');
      input.addEventListener('input', () => {
        customColors = input.value;
        change((s) => { s.palette = { kind: 'custom', colors: parseHexList(customColors) }; });
      });
      paletteFields.push(el('label', { class: 'field' }, [el('span', { class: 'field-head' }, ['2 to 16 colours, like #1a2b3c']), input]));
    }

    const selfMoving = scene.source.kind === 'procedural' || scene.source.kind === 'generated';
    const motionFields: Node[] = selfMoving
      ? [el('p', { class: 'sub', textContent: 'This scene moves by itself.' })]
      : [select('Movement', [
        { value: 'none', label: 'Still' }, { value: 'drift', label: 'Drift' }, { value: 'flow', label: 'Flow' },
      ], m.kind, (v) => change((s) => { s.motion.kind = v as Scene['motion']['kind']; }, true))];
    if (m.kind !== 'none' && !selfMoving) {
      motionFields.push(
        slider('Amount', { min: 0, max: 0.2, step: 0.005, value: m.amount, format: (v) => v.toFixed(3) }, (v) => change((s) => { s.motion.amount = v; })),
        unit('Speed', m.speed, (s, v) => { s.motion.speed = v; }, 0, 4, 0.05),
      );
    }

    // Treatments
    const colour = (label: string, value: string, set: (s: Scene, v: string) => void) => {
      const input = el('input', { type: 'color', value });
      input.addEventListener('input', () => change((s) => set(s, input.value)));
      return el('label', { class: 'field row' }, [el('span', { class: 'field-head' }, [label]), input]);
    };
    const check = (label: string, checked: boolean, set: (s: Scene, v: boolean) => void) => {
      const box = el('input', { type: 'checkbox', checked });
      box.addEventListener('change', () => change((s) => set(s, box.checked), true));
      return el('label', { class: 'check' }, [box, label]);
    };
    const treatments = scene.treatments ?? [];
    const treatmentFields: Node[] = treatments.flatMap((t, i) => {
      const at = (s: Scene) => s.treatments![i];
      const rows: Node[] = [check(TREATMENT_LABELS[t.kind][0], t.enabled, (s, v) => { at(s).enabled = v; })];
      if (t.enabled) {
        rows.push(el('div', { class: 'nested' }, [
          unit('Cell size', t.cellSize, (s, v) => { at(s).cellSize = v; }, 4, 48, 1),
          unit('Trail', t.trail, (s, v) => { at(s).trail = v; }, 0.05, 4),
          unit('Density', t.density, (s, v) => { at(s).density = v; }),
          unit('Response', t.response, (s, v) => { at(s).response = v; }, 0, 3),
          unit('Glow', t.glow, (s, v) => { at(s).glow = v; }),
          unit('Picture underneath', t.sourceVisibility, (s, v) => { at(s).sourceVisibility = v; }),
          colour('Tint', t.color, (s, v) => { at(s).color = v; }),
          button('Remove', () => change((s) => { s.treatments!.splice(i, 1); }, true)),
        ]));
      }
      return rows;
    });
    if (treatments.length < 4) {
      treatmentFields.push(el('div', { class: 'adders' }, TREATMENT_KINDS.map((kind) => {
        const b = button(`+ ${TREATMENT_LABELS[kind][0]}`, () => change((s) => {
          (s.treatments ??= []).push({ kind, enabled: true, cellSize: 12, trail: 0.8, glow: 0.75, density: 0.72, response: 1.1, color: '#ffd36b', sourceVisibility: 0.82 });
        }, true));
        b.title = TREATMENT_LABELS[kind][1];
        return b;
      })));
    }

    // Living effects
    const living = scene.living ?? [];
    const livingFields: Node[] = living.flatMap((l, i) => {
      const at = (s: Scene) => s.living![i];
      const rows: Node[] = [check(LIVING_LABELS[l.kind][0], l.enabled, (s, v) => { at(s).enabled = v; })];
      if (l.enabled) {
        const draw = button(drawRegionFor === i ? 'Now drag on the picture…' : 'Draw its area on the picture', () => { drawRegionFor = drawRegionFor === i ? null : i; buildPanel(); });
        rows.push(el('div', { class: 'nested' }, [
          draw,
          unit('Strength', l.intensity, (s, v) => { at(s).intensity = v; }),
          unit('Speed', l.speed, (s, v) => { at(s).speed = v; }, 0, 4, 0.05),
          colour('Colour', l.color ?? (l.kind === 'rain' ? '#a9c9e8' : '#ff9b38'), (s, v) => { at(s).color = v; }),
          button('Remove', () => change((s) => { s.living!.splice(i, 1); }, true)),
        ]));
      }
      return rows;
    });
    if (living.length < 8) {
      livingFields.push(el('div', { class: 'adders' }, LIVING_KINDS.map((kind) => {
        const b = button(`+ ${LIVING_LABELS[kind][0]}`, () => {
          change((s) => {
            (s.living ??= []).push({ kind, enabled: true, region: kind === 'rain' ? { x: 0, y: 0, width: 1, height: 1 } : { x: 0.4, y: 0.4, width: 0.2, height: 0.3 }, intensity: 0.6, speed: 1 });
          });
          drawRegionFor = kind === 'rain' ? null : (scene.living?.length ?? 1) - 1;
          buildPanel();
        });
        b.title = LIVING_LABELS[kind][1];
        return b;
      })));
    }

    // Sound
    const audio = scene.audio ?? DEFAULT_AUDIO;
    const setAudio = (edit: (a: NonNullable<Scene['audio']>) => void, rebuild = false) => change((s) => { s.audio = structuredClone(s.audio ?? DEFAULT_AUDIO); edit(s.audio); }, rebuild);
    const soundButton: HTMLButtonElement = button(runtime.sound.started() ? 'Stop sound' : 'Start sound', async () => {
      if (runtime.sound.started()) { runtime.sound.stop(); if (music) runtime.sound.setMusic(music.url); runtime.sound.setScene(scene.audio); }
      else await runtime.sound.start();
      buildPanel();
    }, runtime.sound.started() ? '' : 'primary');
    const musicPicker = el('input', { type: 'file', accept: 'audio/*', hidden: true });
    musicPicker.addEventListener('change', () => { const f = musicPicker.files?.[0]; if (f) void api.setMusic(f, f.name).then(buildPanel); });
    const soundFields: Node[] = [
      el('p', { class: 'sub', textContent: 'Sound never starts by itself. Effects can react to it once it is on.' }),
      el('div', { class: 'row' }, [soundButton, meter]),
      select('Ambience', AMBIENCE_KINDS.map((k) => ({ value: k, label: AMBIENCE_LABELS[k] })), audio.ambience.kind, (v) => setAudio((a) => { a.ambience.kind = v as typeof a.ambience.kind; }, true)),
      slider('Ambience volume', { min: 0, max: 1, step: 0.01, value: audio.ambience.gain, format: num }, (v) => setAudio((a) => { a.ambience.gain = v; })),
      music
        ? el('div', { class: 'row' }, [el('span', { class: 'sub', textContent: `Music: ${music.name}` }), button('Remove', () => void api.setMusic(null).then(buildPanel))])
        : button('Add a music file', () => musicPicker.click()),
      musicPicker,
      slider('Music volume', { min: 0, max: 1, step: 0.01, value: audio.music.gain, format: num }, (v) => setAudio((a) => { a.music.gain = v; })),
      slider('Master volume', { min: 0, max: 1, step: 0.01, value: audio.master.gain, format: num }, (v) => setAudio((a) => { a.master.gain = v; })),
    ];

    // Effects
    const effectFields: Node[] = scene.effects.flatMap((effect, i) => {
      const rows: Node[] = [check(effect.name.replace(/-/g, ' '), effect.enabled, (s, v) => { s.effects[i].enabled = v; })];
      if (effect.enabled) {
        rows.push(el('div', { class: 'nested' }, [
          unit('Intensity', effect.intensity, (s, v) => { s.effects[i].intensity = v; }),
          ...effect.params.map((p, j) => slider(p.label, { min: p.min, max: p.max, step: (p.max - p.min) / 200, value: p.value, format: num }, (v) => change((s) => { s.effects[i].params[j].value = v; }))),
        ]));
      }
      return rows;
    });
    const paste = el('textarea', { rows: 3, spellcheck: false, placeholder: 'Paste the effect your agent wrote' });
    paste.setAttribute('aria-label', 'Effect from your agent');
    const addPasted = button('Add this effect', () => {
      try { if (api.addEffect(parsePastedEffect(paste.value)).ok) buildPanel(); }
      catch (err) { say(err instanceof Error ? err.message : String(err)); }
    });
    const copyPrompt = button('Copy prompt for your agent', () => copy(copyPrompt, buildAgentPrompt(scene)));

    // Save and export
    const save = (label: string, format: string, filename: string, busy = 'Working…') => {
      const b: HTMLButtonElement = button(label, async () => {
        b.disabled = true;
        const original = b.textContent;
        b.textContent = busy;
        try { downloadBlob(await api.exportAs(format), filename); }
        catch (err) { say(err instanceof Error ? err.message : String(err)); }
        finally { b.textContent = original; b.disabled = !hasSource; }
      });
      b.disabled = !hasSource;
      return b;
    };
    const base = name.replace(/[^\w\- ]+/g, '').trim() || 'vibe-curator';
    const copyScene = button('Copy scene', () => copy(copyScene, JSON.stringify(scene, null, 2)));

    const nameInput = el('input', { type: 'text', value: name, class: 'name' });
    nameInput.setAttribute('aria-label', 'Scene name');
    nameInput.addEventListener('input', () => { name = nameInput.value; dirty = true; });
    const saveButton: HTMLButtonElement = button(project ? 'Save' : 'Save to your projects', async () => {
      try { await api.saveProject(); flash(saveButton, 'Saved'); }
      catch (err) { say(err instanceof Error ? err.message : String(err)); }
    }, 'primary');
    saveButton.disabled = !hasSource;
    const playButton = button('Play full screen', () => setView('play'));
    playButton.disabled = !hasSource;
    const copyButton: HTMLButtonElement = button('Save a copy', async () => {
      try { await api.saveProject(undefined, true); buildPanel(); }
      catch (err) { say(err instanceof Error ? err.message : String(err)); }
    });

    const gen = scene.source.kind === 'generated' ? scene.generator : undefined;
    const copyCode: HTMLButtonElement = button('Copy its code', () => copy(copyCode, gen?.glsl ?? ''));
    if (gen && firstCode?.ref !== scene.source.ref) firstCode = { ref: scene.source.ref, glsl: gen.glsl };
    // Fine-tuning rewrites one number or colour in the code itself. One change a frame is plenty, and each is a recompile.
    let queued: string | null = null;
    const setCode = (glsl: string) => {
      if (queued === null) requestAnimationFrame(() => { const next = queued!; queued = null; change((s) => { s.generator!.glsl = next; }); });
      queued = glsl;
    };
    const live = () => queued ?? scene.generator!.glsl;
    const numbers = gen ? findNumbers(gen.glsl) : [];
    const colours = gen ? findColours(gen.glsl).slice(0, 12) : [];
    const swatches = colours.map((c) => {
      let now = c.hex;
      const input = el('input', { type: 'color', value: c.hex, title: `Used ${c.uses} time${c.uses === 1 ? '' : 's'}` });
      input.addEventListener('input', () => { setCode(setColour(live(), now, input.value)); now = input.value; });
      return input;
    });
    const codeBox = el('textarea', { class: 'code', rows: 14, spellcheck: false, value: gen?.glsl ?? '' });
    const codeNote = el('p', { class: 'sub', textContent: 'Changes run as you type. If the code has a mistake, the picture stays as it was.' });
    codeNote.setAttribute('role', 'status');
    let typing = 0;
    codeBox.addEventListener('input', () => {
      clearTimeout(typing);
      typing = window.setTimeout(() => {
        const checked = runtime.renderer.checkGenerator(codeBox.value);
        codeNote.className = checked.ok ? 'sub' : 'notice';
        codeNote.textContent = checked.ok ? 'Running.' : checked.log.trim().split('\n').slice(0, 4).join('\n');
        if (checked.ok) change((s) => { s.generator!.glsl = codeBox.value; });
      }, 350);
    });
    const codeFold = el('details', { class: 'making-fold' }, [
      el('summary', { textContent: 'Edit the code' }), codeBox, codeNote,
      el('div', { class: 'row' }, [button('Show sliders for my changes', () => buildPanel()), copyCode]),
    ]);
    codeFold.open = codeOpen;
    codeFold.addEventListener('toggle', () => { codeOpen = codeFold.open; });
    const changed = Boolean(gen && firstCode && firstCode.glsl !== gen.glsl);
    const generatedFields: Node[] = gen ? [
      el('p', { class: 'sub', textContent: 'This whole picture is drawn by code, live. Adjust it here; nothing is redrawn from scratch.' }),
      ...gen.params.map((p, j) => slider(p.label, { min: p.min, max: p.max, step: (p.max - p.min) / 200, value: p.value, format: num }, (v) => change((s) => { s.generator!.params[j].value = v; }))),
      ...(numbers.length ? [el('h3', { textContent: 'Fine-tune' }),
        ...numbers.map((k) => slider(k.label, { min: k.min, max: k.max, step: (k.max - k.min) / 300, value: k.value, format: (v) => String(Number(v.toPrecision(3))) }, (v) => setCode(setNumber(live(), k.name, v))))] : []),
      ...(swatches.length ? [el('h3', { textContent: 'Its colours' }), el('div', { class: 'swatches' }, swatches)] : []),
      ...ai.sceneFields(),
      codeFold,
      ...(changed ? [button('Back to how it was made', () => { const glsl = firstCode!.glsl; change((s) => { s.generator!.glsl = glsl; }, true); })] : []),
    ] : [];

    // One press to the new tab. When the extension is not in this browser, the scene file is saved instead, with what to do next.
    const newTabNote = el('p', { class: 'sub' });
    newTabNote.setAttribute('role', 'status');
    const newTab: HTMLButtonElement = button('Use as my new tab', async () => {
      newTab.disabled = true;
      try {
        const result = await api.useAsNewTab();
        if (result.ok) newTabNote.textContent = 'Done. Open a new tab to see it. It stays on this device.';
        else if (result.reason === 'refused') newTabNote.textContent = result.message;
        else {
          downloadBlob(await api.exportAs('scene'), `${base}.vibe.json`);
          const link = el('a', { href: EXTENSION_URL, target: '_blank', rel: 'noreferrer', textContent: 'Vibe Curator extension' });
          newTabNote.replaceChildren('The scene file was saved instead, because the extension did not answer from this browser. Add the ', link, ' to Chrome, open a new tab, and choose "Use a scene file".');
        }
      } catch (err) { say(err instanceof Error ? err.message : String(err)); }
      finally { newTab.disabled = !hasSource; }
    }, 'primary');
    newTab.disabled = !hasSource;

    type Section = [string, Node[], string?];
    const anyAi = ai.available().text || ai.available().image || ai.available().music;
    // A clip made for posting: the sentence types on, the scene plays, the look flips. The file's ending is the browser's choice.
    const clip: HTMLButtonElement = button('Make a clip to share', async () => {
      clip.disabled = true;
      clip.textContent = 'Recording, 12 seconds…';
      try { const blob = await api.exportAs('clip'); downloadBlob(blob, `${base}-clip.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`); }
      catch (err) { say(err instanceof Error ? err.message : String(err)); }
      finally { clip.textContent = 'Make a clip to share'; clip.disabled = !hasSource; }
    });
    clip.disabled = !hasSource;
    clip.title = 'A 12-second tall video: what you typed, the scene playing, and three other looks.';
    const useIt: Section = ['Use it', [
      newTab, newTabNote,
      el('div', { class: 'actions' }, [clip]),
      el('p', { class: 'sub', textContent: 'Or take it with you:' }),
      el('div', { class: 'actions' }, [
        save('Web page that plays by itself', 'html', `${base}.html`),
        save('GIF loop', 'gif', `${base}.gif`),
        save('Video loop', 'video', `${base}.webm`, 'Recording…'),
        save('PNG picture', 'png', `${base}.png`),
        save('Scene file', 'scene', `${base}.vibe.json`),
        copyScene,
      ])]];
    const lookS: Section = ['Look', [looks]];
    const soundS: Section = ['Sound', soundFields, audio.ambience.kind !== 'none' || music ? 'set' : ''];
    const aiS: Section = ['Create with AI', ai.section(), anyAi ? 'ready' : 'optional'];
    const fine: Section[] = [
      ['Feel', feelFields, feel ? 'on' : ''],
      ['Tone', toneFields],
      ['Dither', ditherFields],
      ['Colours', paletteFields],
    ];
    const effectsS: Section = ['Effects', [...effectFields, copyPrompt, paste, addPasted], scene.effects.filter((e) => e.enabled).length ? `${scene.effects.filter((e) => e.enabled).length} on` : ''];
    const performance: Section = ['Performance', [select('Work rate', [
      { value: 'light', label: 'Light, 15 frames a second' }, { value: 'balanced', label: 'Balanced, 30 frames a second' }, { value: 'full', label: 'Full, 60 frames a second' },
    ], scene.quality ?? 'full', (v) => change((s) => { s.quality = v as Scene['quality']; }))]];
    // A scene drawn by code needs four things: its own controls, a look, sound, and somewhere to go.
    // Everything else is fine-tuning and sits behind one fold. Treatments and living effects need a picture, so they are left out.
    const sections: Section[] = gen
      ? [['This scene', generatedFields, 'made by code'], lookS, soundS, useIt]
      : [
        lookS, aiS, ...fine,
        ['Movement', motionFields],
        ['Treatments', [el('p', { class: 'sub', textContent: 'Redraw the picture from its own movement and edges.' }), ...treatmentFields], treatments.filter((t) => t.enabled).length ? `${treatments.filter((t) => t.enabled).length} on` : ''],
        ['Living effects', [el('p', { class: 'sub', textContent: 'Bring part of a still to life: rain in the sky, sway in a flame.' }), ...livingFields], living.filter((l) => l.enabled).length ? `${living.filter((l) => l.enabled).length} on` : ''],
        soundS, effectsS, performance, useIt,
      ];
    const more: Section[] = gen ? [...fine, effectsS, performance, aiS] : [];
    const folded = ([title, children, note]: Section) => {
      const node = fold(title, children, openSections.has(title), note ?? '');
      node.addEventListener('toggle', () => { if (node.open) openSections.add(title); else openSections.delete(title); });
      return node;
    };

    const scroll = panel.scrollTop;
    panel.replaceChildren(
      el('header', {}, [
        button('← Library', () => setView('home'), 'link'),
        nameInput,
        el('div', { class: 'row' }, [saveButton, ...(project ? [copyButton] : []), playButton]),
        agentStatus,
        agentBox,
      ]),
      errors,
      ...sections.map(folded),
      ...(more.length ? [folded(['More controls', [el('p', { class: 'sub', textContent: 'Fine-tune the dithering, colour and tone, add effects, or write new ones.' }), ...more.map(folded)]])] : []),
    );
    panel.scrollTop = scroll;
  }

  // --- the stage ---------------------------------------------------------------
  const picker = el('input', { type: 'file', accept: 'image/*,video/*,audio/*,.json,application/json', hidden: true });
  const notice = el('p', { class: 'notice' });
  notice.setAttribute('role', 'alert');
  const dropZone = el('div', { class: 'drop' }, [
    el('p', { class: 'drop-title', textContent: 'Drop an image or video' }),
    el('p', { class: 'sub', textContent: 'or a .vibe.json scene file' }),
    el('div', { class: 'drop-actions' }, [
      button('Try the sample', () => void useSample(), 'primary'),
      button('Choose a file', () => picker.click()),
    ]),
    notice,
  ]);
  stageEl.append(dropZone, picker);

  function shown() {
    hasSource = true;
    dropZone.hidden = true;
    notice.textContent = '';
    fit();
  }

  function report(message: string) {
    if (view === 'home') setView('edit');
    notice.textContent = message;
    dropZone.hidden = false;
    dropZone.classList.toggle('over-picture', hasSource);
  }

  function setMusicState(next: Music | null) {
    edits++;
    if (music) URL.revokeObjectURL(music.url);
    music = next;
    runtime.sound.setMusic(next ? next.url : null);
  }

  /** Begin a fresh, unsaved scene. */
  function fresh(nextName: string) {
    project = null;
    name = nextName;
    madeFrom = '';
    setMusicState(null);
    drawRegionFor = null;
  }

  async function currentBundle(): Promise<SceneBundle> {
    const held = slot.current();
    const bundle: SceneBundle = {
      version: 1,
      scene: structuredClone(scene),
      source: scene.source.kind === 'generated' ? { kind: 'generated' }
        : scene.source.kind === 'procedural' || !held ? { kind: 'procedural' } : { kind: held.kind, dataUrl: await blobToDataUrl(held.blob) },
      meta: { name },
    };
    if (bundle.source.kind === 'procedural' && scene.source.kind !== 'procedural') throw new Error('There is no picture yet. Create a scene first.');
    if (music) bundle.music = { name: music.name, dataUrl: await blobToDataUrl(music.blob) };
    bundle.meta!.tags = autoTags(bundle);
    return bundle;
  }

  const current = (): SceneResult => ({ ok: true, scene: structuredClone(scene) });
  const refused = (errs: string[]): SceneResult => ({ ok: false, errors: errs });
  const baseName = (file: string) => (file.split(/[\\/]/).pop() ?? file).replace(/\.[^.]+$/, '') || 'Untitled scene';

  function finish(ok: boolean): SceneResult {
    if (ok) paletteChoice = choiceOf(scene.palette);
    if (view === 'home') setView('edit');
    buildPanel();
    return ok ? current() : refused(lastErrors);
  }

  /** Everything the page can do. The panel and the agent plugin both go through this. */
  const api: PageApi = {
    async loadBlob(blob, kind, fileName, lookId, ref) {
      const look = LOOKS.find((l) => l.id === lookId);
      if (lookId && !look) return refused([`There is no look called "${lookId}". Use one of: ${LOOKS.map((l) => l.id).join(', ')}.`]);
      const token = slot.begin();
      const loaded = await loadSource(blob, kind);
      if (!slot.accept(token, loaded)) return refused(['Another file was opened before this one finished loading.']);
      runtime.setMedia(loaded.element);
      fresh(baseName(fileName));
      // A new picture keeps the look you were working with, but not treatments drawn for the last one.
      const kept = withBuiltins({ ...bringToLife(defaultScene({ kind, ref: ref ?? fileName })), dither: scene.dither, palette: scene.palette, effects: scene.effects });
      // Tone belongs to the picture before it, so the look is put on afresh for this one's own light.
      const worn = look ?? LOOKS.find((l) => l.id === activeLook && l.id === lookWorn(scene));
      const next = worn ? wear(worn, kept) : kept;
      if (look) activeLook = look.id;
      const ok = apply(next);
      shown();
      return finish(ok);
    },

    openBuiltin(ref, lookId) {
      if (!(PROCEDURAL_SOURCES as readonly string[]).includes(ref)) return refused([`There is no built-in scene called "${ref}". Use one of: ${PROCEDURAL_SOURCES.join(', ')}.`]);
      const look = LOOKS.find((l) => l.id === (lookId ?? 'dusk'));
      if (!look) return refused([`There is no look called "${lookId}". Use one of: ${LOOKS.map((l) => l.id).join(', ')}.`]);
      slot.begin();
      runtime.setMedia(null);
      fresh(BUILTIN_NAMES[ref] ?? ref);
      activeLook = look.id;
      const ok = apply(look.apply(withBuiltins(defaultScene({ kind: 'procedural', ref }))));
      shown();
      return finish(ok);
    },

    createGenerated(input, lookId) {
      const g = (input ?? {}) as { name?: unknown; glsl?: unknown; params?: unknown };
      const glsl = String(g.glsl ?? '');
      const compiled = runtime.renderer.checkGenerator(glsl);
      if (!compiled.ok) return refused([`The scene did not compile:\n${compiled.log}`]);
      const title = String(g.name ?? '').trim() || 'Generated scene';
      const ref = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'generated-scene';
      const generator = { glsl, params: (Array.isArray(g.params) ? g.params : []) as NonNullable<Scene['generator']>['params'] };
      // Sending a scene of the same name again refines it: the look, colours and sound stay as they are.
      if (hasSource && scene.source.kind === 'generated' && scene.source.ref === ref && !lookId) return api.setScene({ ...scene, generator });
      const look = LOOKS.find((l) => l.id === (lookId ?? 'cinematic'));
      if (!look) return refused([`There is no look called "${lookId}". Use one of: ${LOOKS.map((l) => l.id).join(', ')}.`]);
      const next = look.apply(withBuiltins({ ...defaultScene({ kind: 'generated', ref }), generator }));
      const checked = validateScene(next);
      if (!checked.ok) return checked;
      slot.begin();
      runtime.setMedia(null);
      fresh(title);
      activeLook = look.id;
      const ok = apply(next);
      if (ok) shown();
      return finish(ok);
    },

    async openBundle(input) {
      const bundle = input as SceneBundle;
      if (!bundle || bundle.version !== 1 || !bundle.scene || !bundle.source
        || (bundle.source.kind !== 'procedural' && bundle.source.kind !== 'generated' && typeof bundle.source.dataUrl !== 'string')) {
        return refused(['That file is not a Vibe Curator scene file.']);
      }
      const checked = validateScene(bundle.scene);
      if (!checked.ok) return checked;
      if (bundle.source.kind === 'procedural' || bundle.source.kind === 'generated') {
        if (bundle.source.kind !== checked.scene.source.kind) return refused(['That scene file does not match its own picture.']);
        slot.begin();
        runtime.setMedia(null);
      } else {
        const token = slot.begin();
        const loaded = await loadSource(await dataUrlToBlob(bundle.source.dataUrl), bundle.source.kind === 'video' ? 'video' : 'image');
        if (!slot.accept(token, loaded)) return refused(['Another file was opened before this one finished loading.']);
        runtime.setMedia(loaded.element);
      }
      fresh(bundle.meta?.name ?? baseName(checked.scene.source.ref));
      if (bundle.music) {
        const blob = await dataUrlToBlob(bundle.music.dataUrl);
        setMusicState({ name: bundle.music.name, blob, url: URL.createObjectURL(blob) });
      }
      const ok = apply(withBuiltins(checked.scene));
      if (ok) activeLook = lookWorn(scene);
      shown();
      return finish(ok);
    },

    getScene: current,

    setScene(next) {
      const ok = apply(next as Scene);
      if (ok) paletteChoice = choiceOf(scene.palette);
      buildPanel();
      return ok ? current() : refused(lastErrors);
    },

    patchScene(patch) { return api.setScene(patchScene(scene, patch)); },

    addEffect(input) {
      const effect = input as SceneEffect;
      const check = runtime.renderer.checkEffect(String(effect?.glsl ?? ''));
      if (!check.ok) {
        const errs = [`The effect did not compile:\n${check.log}`];
        errors.replaceChildren(...errs.map((e) => el('p', { textContent: e })));
        return refused(errs);
      }
      const next = structuredClone(scene);
      const entry: SceneEffect = { name: effect.name || 'effect', glsl: effect.glsl, params: effect.params ?? [], intensity: effect.intensity ?? 1, enabled: true };
      const same = next.effects.findIndex((e) => e.name === entry.name);
      if (same >= 0) next.effects[same] = entry; // an agent refining its effect replaces it
      else {
        // Make room by dropping a built-in that is switched off; it can always be added back.
        if (next.effects.length >= 16) {
          const spare = next.effects.findIndex((e) => !e.enabled && BUILTIN_EFFECTS.some((b) => b.name === e.name));
          if (spare >= 0) next.effects.splice(spare, 1);
        }
        next.effects.push(entry);
      }
      openSections.add('Effects');
      return api.setScene(next);
    },

    async screenshot() {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      runtime.render(performance.now() / 1000);
      return runtime.renderer.toPNG(Math.max(1, Math.floor(1024 / runtime.renderer.readGrid().width)));
    },

    async bundleForChat() {
      const { music: _music, ...bundle } = await currentBundle();
      if (bundle.source.kind === 'video') throw new Error('A clip is too large to show inside the chat. It is playing in the studio.');
      const held = slot.current();
      if (bundle.source.kind === 'image' && held && 'naturalWidth' in held.element) {
        const e = held.element, k = Math.min(1, 1280 / Math.max(e.naturalWidth, e.naturalHeight));
        const small = el('canvas', { width: Math.max(1, Math.round(e.naturalWidth * k)), height: Math.max(1, Math.round(e.naturalHeight * k)) });
        small.getContext('2d')!.drawImage(e, 0, 0, small.width, small.height);
        bundle.source = { kind: 'image', dataUrl: small.toDataURL('image/jpeg', 0.85) };
      }
      return bundle;
    },

    async frames() {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      // A clip runs on its own clock, so it is watched for a moment; everything else can be asked for any time.
      const clip = scene.source.kind === 'video';
      const from = performance.now() / 1000;
      const frames: Frame[] = [];
      let sheet: HTMLCanvasElement | null = null;
      for (const [i, after] of (clip ? [0, 0.4, 0.8, 1.2] : [0, 0.4, 18, 61]).entries()) {
        if (clip && i) await new Promise((r) => setTimeout(r, 400));
        runtime.render(from + after);
        const grid = runtime.renderer.readGrid();
        frames.push(grid);
        const k = Math.max(1, Math.floor(640 / grid.width)), w = grid.width * k, h = grid.height * k;
        sheet ??= el('canvas', { width: w * 2 + 4, height: h * 2 + 4 });
        const ctx = sheet.getContext('2d')!;
        ctx.imageSmoothingEnabled = false;
        const x = (i % 2) * (w + 4), y = Math.floor(i / 2) * (h + 4);
        ctx.drawImage(await createImageBitmap(new ImageData(new Uint8ClampedArray(grid.data), grid.width, grid.height)), x, y, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x + 6, y + 6, 66, 22);
        ctx.fillStyle = '#fff';
        ctx.font = '14px sans-serif';
        ctx.fillText(i ? `+${after} s` : 'now', x + 14, y + 22);
      }
      runtime.render(performance.now() / 1000);
      return { mime: 'image/jpeg', base64: sheet!.toDataURL('image/jpeg', 0.9).split(',')[1], notes: statNotes(frameStats(frames), scene.source.kind !== 'generated') };
    },

    async exportAs(format, options) {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      runtime.render(performance.now() / 1000);
      if (format === 'png') return runtime.renderer.toPNG(options?.scale);
      const loop = { ...options, seconds: options?.seconds ?? loopSeconds(scene) };
      if (format === 'gif') return renderGif(runtime.frames(), loop);
      if (format === 'video' || format === 'webm' || format === 'mp4') return recordVideo(runtime.frames(), loop);
      if (format === 'clip') {
        const frames = runtime.frames();
        const caption = String((options as { caption?: unknown } | undefined)?.caption ?? '').trim() || madeFrom || name;
        return recordClip({ scene, worn: lookWorn(scene), caption, seconds: options?.seconds, show: (s) => { runtime.setScene(s); }, frame: (t) => { frames.render(t); return frames.readGrid(); } });
      }
      const bundle = await currentBundle();
      if (format === 'html') return new Blob([buildHtml(bundle, playerSource)], { type: 'text/html' });
      if (format === 'scene') return new Blob([JSON.stringify(bundle)], { type: 'application/json' });
      throw new Error(`Unknown format "${format}". Use png, gif, video, clip, html or scene.`);
    },

    async setMusic(blob, fileName) {
      setMusicState(blob ? { name: fileName ?? 'music', blob, url: URL.createObjectURL(blob) } : null);
      if (blob && !scene.audio) change((s) => { s.audio = structuredClone(DEFAULT_AUDIO); });
      dirty = true;
      openSections.add('Sound');
      buildPanel();
      return { music: music?.name ?? null };
    },

    async saveProject(newName, asCopy) {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      if (newName) name = newName;
      const all = await library.all();
      const others = all.filter((p) => asCopy || p.id !== project?.id).map((p) => p.name);
      if (asCopy || !project) { name = uniqueName(name.trim() || 'Untitled scene', others); project = { id: newId(), createdAt: Date.now(), folder: asCopy ? project?.folder : undefined }; }
      const bundle = await currentBundle();
      runtime.render(performance.now() / 1000);
      const thumb = await blobToDataUrl(await runtime.renderer.toPNG(1));
      const record: Project = { id: project.id, name: name.trim() || 'Untitled scene', tags: bundle.meta?.tags ?? [], folder: project.folder, createdAt: project.createdAt, updatedAt: Date.now(), thumb, bundle };
      await library.put(record);
      dirty = false;
      void home.refresh();
      buildPanel();
      return { id: record.id, name: record.name };
    },

    async listProjects() {
      return (await library.all()).sort((a, b) => b.updatedAt - a.updatedAt).map((p) => ({ id: p.id, name: p.name, tags: p.tags, folder: p.folder }));
    },

    async openProject(id) {
      const found = await library.get(id);
      if (!found) return refused([`There is no saved project with the id "${id}". Use list_projects to see them.`]);
      const result = await api.openBundle(found.bundle);
      if (result.ok) { project = { id: found.id, createdAt: found.createdAt, folder: found.folder }; name = found.name; dirty = false; buildPanel(); }
      return result;
    },

    async useAsNewTab(id) {
      if (!hasSource) return { ok: false, reason: 'refused', message: 'There is no scene open yet.' };
      if (id && /^[a-p]{32}$/.test(id)) { try { localStorage.setItem('vibe.extensionId', id); } catch { /* used for this call only */ } }
      return sendToNewTab(await currentBundle(), undefined, extensionIds(typeof localStorage === 'undefined' ? undefined : localStorage));
    },

    say(text) { agentNote.textContent = text; },

    editGenerated(edits, sliders) {
      if (!hasSource || scene.source.kind !== 'generated' || !scene.generator) return refused(['The open scene is not a generated one. Use create_generated_scene first.']);
      const params = structuredClone(scene.generator.params);
      for (const [label, value] of Object.entries((sliders ?? {}) as Record<string, unknown>)) {
        const p = params.find((x) => x.label.toLowerCase() === label.toLowerCase());
        if (!p || typeof value !== 'number') return refused([p ? `The slider "${label}" needs a number.` : `There is no slider called "${label}". This scene has: ${params.map((x) => x.label).join(', ') || 'none'}.`]);
        p.value = value;
      }
      if (Array.isArray(edits) && !edits.length) return api.setScene({ ...scene, generator: { ...scene.generator, params } });
      const edited = applyEdits(scene.generator.glsl, edits);
      if (!edited.ok) return refused([edited.error]);
      const compiled = runtime.renderer.checkGenerator(edited.glsl);
      if (!compiled.ok) return refused([`After the edit the scene did not compile, so nothing changed:\n${compiled.log}`]);
      return api.setScene({ ...scene, generator: { glsl: edited.glsl, params } });
    },

    aiAvailable: () => ai.available(),
    generateImage: (prompt, style) => ai.generateImage(prompt, style),
    generateScene: (prompt) => ai.generateScene(prompt).then((r) => { madeFrom = prompt.trim(); return r; }).then((r) => ({ name: r.name, notes: r.notes, attempts: r.attempts, reviews: r.reviews })),
    generateMusic: (prompt) => ai.generateMusic(prompt),
    directScene: (hint) => ai.directScene(hint),

    describe() {
      return {
        generation: { ...ai.available(), note: 'Only what keys the person added allow; null is normal and nothing is missing. Never ask for a key: make pictures with your own image tool if you have one, and draw or write everything else yourself.' },
        looks: LOOKS.map((l) => ({ id: l.id, label: l.label, what: l.help })),
        builtInScenes: PROCEDURAL_SOURCES,
        ditherModes: DITHER_MODES,
        palettes: PRESET_PALETTES,
        builtInEffects: BUILTIN_EFFECTS.map((e) => ({ name: e.name, params: e.params })),
        treatments: Object.fromEntries(TREATMENT_KINDS.map((k) => [k, TREATMENT_LABELS[k][1]])),
        livingEffects: Object.fromEntries(LIVING_KINDS.map((k) => [k, LIVING_LABELS[k][1]])),
        ambience: AMBIENCE_KINDS,
        loopSeconds: loopSeconds(scene),
        effectContract: EFFECT_CONTRACT,
        generatedSceneContract: SCENE_CONTRACT,
        sceneFields: {
          'motion.kind': 'none | drift | flow', 'motion.amount': '0 to 0.2', 'motion.speed': '0 to 4',
          'dither.grid': 'whole number 16 to 1024 (pixels across)', 'dither.strength': '0 to 1', 'dither.animate': '0 to 1',
          'dither.cell': '2 to 32 (halftone dot size)', 'dither.angle': '0 to 180 (halftone)',
          'palette': '{kind:"preset",name} | {kind:"custom",colors:["#rrggbb",...2 to 16]} | {kind:"auto",count:2 to 16}',
          'tone.brightness': '-1 to 1', 'tone.contrast': '-1 to 1',
          'feel': '{mood, motion, depth, glow, atmosphere, intensity} each 0 to 1; leave out for none. mood 0.5 and motion 0.5 are neutral',
          'treatments[]': '{kind, enabled, cellSize 4-48, trail 0.05-4, glow 0-1, density 0-1, response 0-3, color "#rrggbb", sourceVisibility 0-1}; at most 4. Send the whole list',
          'living[]': '{kind, enabled, region:{x,y,width,height} as 0-1 fractions of the picture from its top left, mask?:[{x,y}] 3-64 points, intensity 0-1, speed 0-4, color?}; at most 8. Look at a screenshot to place the region',
          'audio': '{ambience:{kind,gain 0-1}, music:{gain 0-1}, master:{gain 0-1}}. Sound only plays after the person presses Start sound',
          'quality': 'light | balanced | full',
          'generator': '{glsl, params:[{label,min,max,value}] up to 4}: the code of a generated scene. Present only when source.kind is "generated"; change it with create_generated_scene, or patch generator.params to move a slider',
          'effects[]': '{name, glsl, params:[{label,min,max,value}] up to 4, intensity 0 to 1, enabled}; at most 16',
        },
      };
    },
  };

  async function guarded(work: () => Promise<SceneResult> | SceneResult) {
    try {
      const result = await work();
      if (!result.ok) report(result.errors.join(' '));
      return result.ok;
    } catch (err) {
      report(err instanceof Error ? err.message : String(err));
      return false;
    }
  }

  async function useFile(file: File) {
    const kind = kindOfFile(file.type, file.name);
    if (kind === 'unsupported') { report(UNSUPPORTED_MESSAGE); return; }
    if (kind === 'audio') {
      if (!hasSource) { report('Open a picture or clip first, then add the music to it.'); return; }
      await api.setMusic(file, file.name);
      return;
    }
    if (kind === 'scene') {
      await guarded(async () => {
        let parsed: unknown;
        try { parsed = JSON.parse(await file.text()); } catch { return refused(['That file is not a Vibe Curator scene file.']); }
        return api.openBundle(parsed);
      });
      return;
    }
    await guarded(() => api.loadBlob(file, kind, file.name));
  }

  async function useSample() {
    await guarded(async () => api.loadBlob(await getSample(), 'image', 'sample.jpg'));
  }

  async function galleryBundle(item: GalleryItem): Promise<SceneBundle> {
    return {
      version: 1,
      scene: structuredClone(item.scene),
      source: item.scene.source.kind === 'generated' ? { kind: 'generated' } : item.source === 'procedural' ? { kind: 'procedural' } : { kind: 'image', dataUrl: await blobToDataUrl(await getSample()) },
      meta: { name: item.name, description: item.description },
    };
  }

  picker.addEventListener('change', () => {
    const file = picker.files?.[0];
    if (file) void useFile(file);
    picker.value = '';
  });
  window.addEventListener('dragover', (e) => { e.preventDefault(); stageEl.classList.add('dragging'); });
  window.addEventListener('dragleave', () => stageEl.classList.remove('dragging'));
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    stageEl.classList.remove('dragging');
    const file = e.dataTransfer?.files[0];
    if (file) void useFile(file);
  });
  dropZone.addEventListener('click', (e) => {
    if (hasSource && e.target === dropZone) dropZone.hidden = true; // clicking the message over a picture dismisses it
  });

  // Drawing a living effect's area straight on the picture.
  let dragStart: { x: number; y: number } | null = null;
  const fraction = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)), y: Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)) };
  };
  const dragTo = (e: PointerEvent) => {
    if (!dragStart || drawRegionFor === null) return;
    const p = fraction(e), i = drawRegionFor;
    const region = { x: Math.min(p.x, dragStart.x), y: Math.min(p.y, dragStart.y), width: Math.max(0.02, Math.abs(p.x - dragStart.x)), height: Math.max(0.02, Math.abs(p.y - dragStart.y)) };
    change((s) => { if (s.living?.[i]) { s.living[i].region = region; delete s.living[i].mask; } });
  };
  canvas.addEventListener('pointerdown', (e) => { if (drawRegionFor !== null && view === 'edit') { dragStart = fraction(e); canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', dragTo);
  canvas.addEventListener('pointerup', (e) => { if (dragStart) { dragTo(e); dragStart = null; drawRegionFor = null; buildPanel(); } });

  // --- views -------------------------------------------------------------------
  // One runtime serves the library preview, the editor and the player, as in the
  // original: what you edit is what plays.
  function fit() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const box = stageEl.getBoundingClientRect();
    if (view === 'play') {
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      runtime.renderer.resize(box.width * ratio, box.height * ratio);
      return;
    }
    const shape = runtime.shape();
    const size = containSize(box.width, box.height, shape.width, shape.height);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    runtime.renderer.resize(size.width * ratio, size.height * ratio);
  }
  new ResizeObserver(fit).observe(stageEl);

  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  const wake = () => {
    if (view !== 'play') return;
    app.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => app.classList.add('idle'), 2500);
  };
  window.addEventListener('pointermove', wake);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && view === 'play') history.back(); else wake(); });

  function buildChrome() {
    const audio = scene.audio ?? DEFAULT_AUDIO;
    const canHear = audio.ambience.kind !== 'none' || music !== null;
    const soundBtn: HTMLButtonElement = button(runtime.sound.started() ? 'Sound on' : 'Start sound', async () => {
      if (runtime.sound.started()) { muted = !muted; runtime.sound.setMuted(muted); soundBtn.textContent = muted ? 'Sound muted' : 'Sound on'; }
      else { await runtime.sound.start(); soundBtn.textContent = 'Sound on'; }
    }, runtime.sound.started() ? '' : 'primary');
    let muted = false;
    const volume = el('input', { type: 'range', min: '0', max: '1', step: '0.01', value: String(audio.master.gain) });
    volume.setAttribute('aria-label', 'Master volume');
    volume.addEventListener('input', () => change((s) => { s.audio = structuredClone(s.audio ?? DEFAULT_AUDIO); s.audio.master.gain = Number(volume.value); }));
    chrome.replaceChildren(
      el('div', { class: 'chrome-top' }, [button('← Back', () => history.back()), el('span', { class: 'chrome-name', textContent: name })]),
      el('div', { class: 'chrome-bottom' }, [
        ...(canHear ? [soundBtn, volume] : [el('span', { class: 'sub', textContent: 'This scene has no sound. Add some in the editor.' })]),
        button('Full screen', () => { if (document.fullscreenElement) void document.exitFullscreen(); else void app.requestFullscreen().catch(() => {}); }),
      ]),
    );
  }

  function setView(next: View, push = true) {
    if (next !== 'home' && !hasSource && next === 'play') next = 'edit';
    if (view === 'play' && next !== 'play' && document.fullscreenElement) void document.exitFullscreen();
    view = next;
    app.className = `view-${next}`;
    if (push) history.pushState({ view: next }, '');
    if (next === 'home') void home.refresh();
    if (next === 'play') { buildChrome(); wake(); }
    if (next === 'edit') buildPanel();
    fit();
  }
  window.addEventListener('popstate', (e) => setView(((e.state as { view?: View } | null)?.view) ?? 'home', false));

  // Gallery thumbnails are drawn by the engine itself, one at a time, on a spare runtime.
  let thumbQueue: Promise<unknown> = Promise.resolve();
  let thumbRuntime: Runtime | null = null;

  /** Four frames of a generated scene as people see it, in one picture, for a model to look at. */
  function lookAtGenerated(generator: NonNullable<Scene['generator']>): Promise<{ image: { mime: string; base64: string }; notes: string }> {
    const W = 640, H = 360, TIMES = [3.0, 3.4, 21.0, 64.0];
    const job = thumbQueue.then(async () => {
      thumbRuntime ??= createRuntime(el('canvas', { width: 480, height: 270 }));
      const rt = thumbRuntime;
      rt.setMedia(null);
      const look = LOOKS.find((l) => l.id === 'cinematic')!;
      const applied = rt.setScene({ ...look.apply({ ...defaultScene({ kind: 'generated', ref: 'preview' }), generator: structuredClone(generator) }), dither: { ...look.apply(defaultScene({ kind: 'generated', ref: 'preview' })).dither, grid: W } });
      if (!applied.ok) throw new Error(applied.errors.join('; '));
      rt.renderer.resize(W, H);
      const sheet = el('canvas', { width: W * 2, height: H * 2 });
      const ctx = sheet.getContext('2d')!;
      const frames: Frame[] = [];
      for (let i = 0; i < TIMES.length; i++) {
        rt.render(TIMES[i]);
        const grid = rt.renderer.readGrid();
        frames.push(grid);
        const x = (i % 2) * W, y = Math.floor(i / 2) * H;
        ctx.drawImage(await createImageBitmap(new ImageData(new Uint8ClampedArray(grid.data), grid.width, grid.height)), x, y, W, H);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(x + 6, y + 6, 66, 22);
        ctx.fillStyle = '#fff';
        ctx.font = '14px sans-serif';
        ctx.fillText(`${TIMES[i].toFixed(1)} s`, x + 14, y + 22);
      }
      const blob = await new Promise<Blob>((resolve, reject) => sheet.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not picture the scene.'))), 'image/jpeg', 0.88));
      return { image: { mime: 'image/jpeg', base64: (await blobToDataUrl(blob)).split(',')[1] }, notes: statNotes(frameStats(frames)) };
    });
    thumbQueue = job.catch(() => {});
    return job;
  }
  function galleryThumb(item: GalleryItem): Promise<string> {
    const job = thumbQueue.then(async () => {
      thumbRuntime ??= createRuntime(el('canvas', { width: 480, height: 270 }));
      const rt = thumbRuntime;
      if (item.source === 'sample') {
        const img = new Image();
        img.src = URL.createObjectURL(await getSample());
        await img.decode();
        rt.setMedia(img);
      } else rt.setMedia(null);
      const applied = rt.setScene({ ...item.scene, dither: { ...item.scene.dither, grid: Math.min(item.scene.dither.grid, 480) } });
      if (!applied.ok) throw new Error(applied.errors.join('; '));
      rt.renderer.resize(480, 270);
      for (const t of [3.0, 3.1, 3.2, 3.3]) rt.render(t); // a few frames so treatments have movement to show
      return blobToDataUrl(await rt.renderer.toPNG(1));
    });
    thumbQueue = job.catch(() => {});
    return job;
  }

  const open = async (bundle: SceneBundle, play: boolean, after?: () => void) => {
    setView('edit');
    if (await guarded(() => api.openBundle(bundle))) { after?.(); dirty = false; if (play) setView('play'); }
  };
  const ai: Ai = createAi({
    checkEffect: (glsl) => runtime.renderer.checkEffect(glsl),
    checkGenerator: (glsl) => runtime.renderer.checkGenerator(glsl),
    lookAtGenerated: (generator) => lookAtGenerated(generator),
    openGenerated: (g) => api.createGenerated(g),
    addEffect: (effect) => api.addEffect(effect),
    scene: () => (hasSource ? scene : null),
    paletteHex: () => runtime.renderer.palette().map(rgbToHex),
    loadPicture: (blob, fileName) => api.loadBlob(blob, 'image', fileName),
    setMusic: (blob, fileName) => api.setMusic(blob, fileName),
    patchScene: (patch) => api.patchScene(patch),
    async sourcePicture() {
      const held = slot.current();
      if (!held) return null;
      const e = held.element;
      const w = 'videoWidth' in e ? e.videoWidth : e.naturalWidth, h = 'videoHeight' in e ? e.videoHeight : e.naturalHeight;
      if (!w || !h) return null;
      const k = Math.min(1, 1024 / Math.max(w, h));
      const small = el('canvas', { width: Math.round(w * k), height: Math.round(h * k) });
      small.getContext('2d')!.drawImage(e, 0, 0, small.width, small.height);
      return { mime: 'image/jpeg', base64: small.toDataURL('image/jpeg', 0.85).split(',')[1] };
    },
    rebuild: () => buildPanel(),
    agent: () => (agent ? (text) => { if (view === 'home') setView('edit'); void askAgent(text); } : null),
  }, localStorage);

  const home = createHome(homeEl, (): HomeActions => ({
    openProject: (p, play) => void open(p.bundle, play, () => { project = { id: p.id, createdAt: p.createdAt, folder: p.folder }; name = p.name; buildPanel(); }),
    openGallery: (item, play) => void galleryBundle(item).then((b) => open(b, play)).then(() => { madeFrom = item.prompt ?? ''; }),
    chooseFile: () => picker.click(),
    useSample: () => void useSample(),
    useBuiltin: (ref) => void guarded(() => api.openBuiltin(ref)),
    describePicture: () => ai.openPicture(),
    describeScene: (text) => ai.openScene(text),
    galleryThumb,
    backToEditor: hasSource ? () => setView('edit') : undefined,
  }));

  window.addEventListener('beforeunload', (e) => { if (dirty && hasSource && project) e.preventDefault(); });

  let last = -Infinity;
  const frame = (now: number) => {
    const gap = 1000 / FRAME_RATE[scene.quality ?? 'full'] - 2;
    if (hasSource && view !== 'home' && now - last >= gap) {
      last = now;
      runtime.render(now / 1000);
      if (meter.isConnected) {
        const levels = runtime.sound.levels();
        meter.classList.toggle('live', levels !== null);
        for (let i = 0; i < 8; i++) (meter.children[i] as HTMLElement).style.height = `${Math.round(Math.min(1, (levels?.bands[i] ?? 0) * 1.6) * 100)}%`;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  apply(LOOKS[0].apply(scene));
  dirty = false;
  buildPanel();

  const address = new URLSearchParams(location.hash.slice(1));
  const agentToken = address.get('agent');
  history.replaceState({ view: agentToken ? 'edit' : 'home' }, '');
  setView(agentToken ? 'edit' : 'home', false);
  if (agentToken) {
    agent = connectAgent(agentToken, address.get('from') ?? '', {
      api,
      onStatus: (text) => { agentStatus.textContent = text; },
      onKeys: (keys) => ai.useSessionKeys(keys),
      onReplaced() {
        agent = null;
        agentBox.replaceChildren(el('p', { class: 'sub', textContent: 'The studio is open in another window now, with this scene in it.' }), button('Use this one instead', () => location.reload()));
        buildPanel();
      },
      async changedBundle() {
        if (!hasSource || kept === edits) return null;
        const at = edits;
        const bundle = await currentBundle();
        kept = at;
        return bundle;
      },
      restore: async (bundle) => { if (!hasSource) { await api.openBundle(bundle); kept = edits; } },
    });
    drawAgentBox();
    buildPanel();
  }
  // For checking the page by hand or from a test: the same API the agent uses.
  (window as unknown as { vibe: PageApi }).vibe = api;
}

if (new URLSearchParams(location.search).has('selftest')) void selfTest();
else studio();
