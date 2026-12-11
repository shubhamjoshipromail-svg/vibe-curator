import {
  BUILTIN_EFFECTS, DITHER_MODES, EFFECT_CONTRACT, PRESET_PALETTES, buildHtml, createRenderer, defaultScene, loopSeconds,
  mergePatch, recordVideo, renderGif, runSelfTest, validateScene,
  type DitherMode, type Renderer, type Scene, type SceneBundle, type SceneEffect,
} from '@vibe-curator/engine';
import { connectAgent } from './agent';
import type { PageApi, SceneResult } from './api';
import playerSource from './generated/player.txt?raw';
import { LOOKS } from './looks';
import { buildAgentPrompt } from './prompt';
import {
  UNSUPPORTED_MESSAGE, blobToDataUrl, containSize, createSourceSlot, dataUrlToBlob, kindOfFile, loadSource,
  parseHexList, parsePastedEffect, type LoadedSource,
} from './source';
import { button, downloadBlob, el, section, select, slider } from './ui';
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

function playground() {
  const canvas = el('canvas');
  const stage = el('main', { class: 'stage' }, [canvas]);
  const panel = el('aside', { class: 'panel' });
  const errors = el('div', { class: 'errors' });
  errors.setAttribute('role', 'status');
  app.replaceChildren(panel, stage);

  let renderer: Renderer;
  try {
    renderer = createRenderer(canvas);
  } catch (err) {
    stage.replaceChildren(el('p', { class: 'fatal', textContent: err instanceof Error ? err.message : String(err) }));
    return;
  }

  let scene: Scene = { ...defaultScene({ kind: 'image', ref: '' }), effects: structuredClone(BUILTIN_EFFECTS) };
  let customColors = '#0d0b1e, #5a2d82, #f26a5b, #fde9b8';
  let hasSource = false;
  let lastErrors: string[] = [];
  const agentStatus = el('p', { class: 'agent-status' });
  let sourceShape = { width: 0, height: 0 };
  let activeLook = LOOKS[0].id;
  // What the Colours menu shows. Kept apart from the scene so that choosing
  // Custom always shows its field, even while the typed colours are not yet valid.
  let paletteChoice = 'mono';
  const choiceOf = (p: Scene['palette']) => (p.kind === 'preset' ? p.name : p.kind);
  const slot = createSourceSlot<LoadedSource>();

  /** Apply a change. A scene the engine refuses is reported and the last good one keeps rendering. */
  function apply(next: Scene): boolean {
    const result = renderer.setScene(next);
    if (result.ok) {
      scene = next;
      errors.replaceChildren();
      return true;
    }
    lastErrors = result.errors;
    errors.replaceChildren(...result.errors.map((e) => el('p', { textContent: e })));
    return false;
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
    setTimeout(() => { target.textContent = original; }, 1200);
  }

  async function copy(target: HTMLButtonElement, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      flash(target, 'Copied');
    } catch {
      flash(target, 'Copy was blocked');
    }
  }

  function buildPanel() {
    const d = scene.dither, m = scene.motion;

    const looks = el('div', { class: 'looks' }, LOOKS.map((look) =>
      button(look.label, () => {
        activeLook = look.id;
        if (apply(look.apply(scene))) paletteChoice = choiceOf(scene.palette);
        buildPanel();
      }, look.id === activeLook ? 'look active' : 'look')));

    const ditherFields: Node[] = [
      select('Pattern', DITHER_LABELS, d.mode, (v) => change((s) => { s.dither.mode = v as DitherMode; }, true)),
      slider('Pixel size', { min: 64, max: 1024, step: 1, value: d.grid, format: (v) => `${v} wide` }, (v) => change((s) => { s.dither.grid = v; })),
      slider('Strength', { min: 0, max: 1, step: 0.01, value: d.strength, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.dither.strength = v; })),
      slider('Grain motion', { min: 0, max: 1, step: 0.01, value: d.animate, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.dither.animate = v; })),
    ];
    if (d.mode === 'halftone') {
      ditherFields.push(
        slider('Dot size', { min: 2, max: 32, step: 0.5, value: d.cell, format: (v) => v.toFixed(1) }, (v) => change((s) => { s.dither.cell = v; })),
        slider('Dot angle', { min: 0, max: 180, step: 1, value: d.angle, format: (v) => `${v}°` }, (v) => change((s) => { s.dither.angle = v; })),
      );
    }

    const paletteFields: Node[] = [
      select('Colours', [
        ...Object.keys(PRESET_PALETTES).map((name) => ({ value: name, label: PALETTE_LABELS[name] ?? name })),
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
      const input = el('input', { type: 'text', value: customColors, spellcheck: false });
      input.setAttribute('aria-label', 'Custom colours, as #rrggbb separated by commas');
      input.addEventListener('input', () => {
        customColors = input.value;
        change((s) => { s.palette = { kind: 'custom', colors: parseHexList(customColors) }; });
      });
      paletteFields.push(el('label', { class: 'field' }, [el('span', { class: 'field-head' }, ['2 to 16 colours, like #1a2b3c']), input]));
    }

    const motionFields: Node[] = [
      select('Movement', [
        { value: 'none', label: 'Still' }, { value: 'drift', label: 'Drift' }, { value: 'flow', label: 'Flow' },
      ], m.kind, (v) => change((s) => { s.motion.kind = v as Scene['motion']['kind']; }, true)),
    ];
    if (m.kind !== 'none') {
      motionFields.push(
        slider('Amount', { min: 0, max: 0.2, step: 0.005, value: m.amount, format: (v) => v.toFixed(3) }, (v) => change((s) => { s.motion.amount = v; })),
        slider('Speed', { min: 0, max: 4, step: 0.05, value: m.speed, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.motion.speed = v; })),
      );
    }

    const tone = scene.tone ?? { brightness: 0, contrast: 0 };
    const toneFields: Node[] = [
      slider('Brightness', { min: -1, max: 1, step: 0.01, value: tone.brightness, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.tone = { ...(s.tone ?? tone), brightness: v }; })),
      slider('Contrast', { min: -1, max: 1, step: 0.01, value: tone.contrast, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.tone = { ...(s.tone ?? tone), contrast: v }; })),
    ];

    const effectFields: Node[] = scene.effects.flatMap((effect, i) => {
      const box = el('input', { type: 'checkbox', checked: effect.enabled });
      box.addEventListener('change', () => change((s) => { s.effects[i].enabled = box.checked; }, true));
      const rows: Node[] = [el('label', { class: 'check' }, [box, effect.name.replace(/-/g, ' ')])];
      if (effect.enabled) {
        rows.push(slider('Intensity', { min: 0, max: 1, step: 0.01, value: effect.intensity, format: (v) => v.toFixed(2) }, (v) => change((s) => { s.effects[i].intensity = v; })));
      }
      return rows;
    });

    const paste = el('textarea', { rows: 3, spellcheck: false, placeholder: 'Paste the effect your agent wrote' });
    paste.setAttribute('aria-label', 'Effect from your agent');
    const addPasted = button('Add this effect', () => {
      try {
        const result = api.addEffect(parsePastedEffect(paste.value));
        if (result.ok) buildPanel();
      } catch (err) {
        errors.replaceChildren(el('p', { textContent: err instanceof Error ? err.message : String(err) }));
      }
    });
    const copyPrompt = button('Copy prompt for your agent', () => copy(copyPrompt, buildAgentPrompt(scene)));

    const save = (label: string, format: string, filename: string, busy = 'Working…') => {
      const b: HTMLButtonElement = button(label, async () => {
        b.disabled = true;
        const original = b.textContent;
        b.textContent = busy;
        try {
          downloadBlob(await api.exportAs(format), filename);
        } catch (err) {
          errors.replaceChildren(el('p', { textContent: err instanceof Error ? err.message : String(err) }));
        } finally {
          b.textContent = original;
          b.disabled = !hasSource;
        }
      }, format === 'png' ? 'primary' : '');
      b.disabled = !hasSource;
      return b;
    };
    const base = (scene.source.ref.split(/[\\/]/).pop() ?? '').replace(/\.[^.]+$/, '') || 'vibe-curator';
    const copyScene = button('Copy scene', () => copy(copyScene, JSON.stringify(scene, null, 2)));

    panel.replaceChildren(
      el('header', {}, [
        el('h1', { textContent: 'Vibe Curator' }),
        el('p', { class: 'sub', textContent: 'Turn any picture or clip into a living, dithered scene. Everything runs in this tab.' }),
        agentStatus,
      ]),
      section('Look', [looks]),
      section('Tone', toneFields),
      section('Dither', ditherFields),
      section('Colours', paletteFields),
      section('Motion', motionFields),
      section('Effects', [...effectFields, copyPrompt, paste, addPasted]),
      errors,
      section('Save', [
        el('div', { class: 'actions' }, [
          save('Save PNG', 'png', `${base}.png`),
          save('Save GIF loop', 'gif', `${base}.gif`),
          save('Save video loop', 'video', `${base}.webm`, 'Recording…'),
          save('Save as a web page', 'html', `${base}.html`),
          save('Save scene file', 'scene', `${base}.vibe.json`),
          copyScene,
          button('Use another file', () => picker.click()),
        ]),
      ]),
    );
  }

  // --- source loading -------------------------------------------------------
  const picker = el('input', { type: 'file', accept: 'image/*,video/*,.json,application/json', hidden: true });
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
  stage.append(dropZone, picker);

  function show(loaded: LoadedSource) {
    renderer.setSource(loaded.element);
    const e = loaded.element;
    sourceShape = e instanceof HTMLVideoElement
      ? { width: e.videoWidth, height: e.videoHeight }
      : { width: e.naturalWidth, height: e.naturalHeight };
    hasSource = true;
    dropZone.hidden = true;
    notice.textContent = '';
    fit();
  }

  function report(message: string) {
    notice.textContent = message;
    dropZone.hidden = false;
    dropZone.classList.toggle('over-picture', hasSource);
  }

  const current = (): SceneResult => ({ ok: true, scene: structuredClone(scene) });
  const refused = (errs: string[]): SceneResult => ({ ok: false, errors: errs });

  /** Everything the page can do. The panel and the agent plugin both go through this. */
  const api: PageApi = {
    async loadBlob(blob, kind, name, lookId, ref) {
      const look = LOOKS.find((l) => l.id === lookId);
      if (lookId && !look) return refused([`There is no look called "${lookId}". Use one of: ${LOOKS.map((l) => l.id).join(', ')}.`]);
      const token = slot.begin();
      const loaded = await loadSource(blob, kind);
      if (!slot.accept(token, loaded)) return refused(['Another file was opened before this one finished loading.']);
      show(loaded);
      const next = structuredClone(look ? look.apply(scene) : scene);
      next.source = { kind, ref: ref ?? name };
      if (look) activeLook = look.id;
      const ok = apply(next);
      if (ok) paletteChoice = choiceOf(scene.palette);
      buildPanel();
      return ok ? current() : refused(lastErrors);
    },

    async openBundle(input) {
      const bundle = input as SceneBundle;
      if (!bundle || bundle.version !== 1 || !bundle.source?.dataUrl || !bundle.scene) {
        return refused(['That file is not a Vibe Curator scene file.']);
      }
      const checked = validateScene(bundle.scene);
      if (!checked.ok) return checked;
      const kind = bundle.source.kind === 'video' ? 'video' : 'image';
      const token = slot.begin();
      const loaded = await loadSource(await dataUrlToBlob(bundle.source.dataUrl), kind);
      if (!slot.accept(token, loaded)) return refused(['Another file was opened before this one finished loading.']);
      show(loaded);
      return api.setScene(checked.scene);
    },

    getScene: current,

    setScene(next) {
      const ok = apply(next as Scene);
      if (ok) paletteChoice = choiceOf(scene.palette);
      buildPanel();
      return ok ? current() : refused(lastErrors);
    },

    patchScene(patch) {
      return api.setScene(mergePatch(scene, patch));
    },

    addEffect(input) {
      const effect = input as SceneEffect;
      const check = renderer.checkEffect(String(effect?.glsl ?? ''));
      if (!check.ok) {
        const errs = [`The effect did not compile:\n${check.log}`];
        errors.replaceChildren(...errs.map((e) => el('p', { textContent: e })));
        return refused(errs);
      }
      const next = structuredClone(scene);
      const entry: SceneEffect = { name: effect.name || 'effect', glsl: effect.glsl, params: effect.params ?? [], intensity: effect.intensity ?? 1, enabled: true };
      const same = next.effects.findIndex((e) => e.name === entry.name);
      if (same >= 0) next.effects[same] = entry; // an agent refining its effect replaces it
      else next.effects.push(entry);
      return api.setScene(next);
    },

    async screenshot() {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      renderer.render(performance.now() / 1000);
      return renderer.toPNG(Math.max(1, Math.floor(1024 / renderer.readGrid().width)));
    },

    async exportAs(format, options) {
      if (!hasSource) throw new Error('There is no picture yet. Create a scene first.');
      renderer.render(performance.now() / 1000);
      if (format === 'png') return renderer.toPNG(options?.scale);
      if (format === 'gif') return renderGif(renderer, options);
      if (format === 'video' || format === 'webm' || format === 'mp4') return recordVideo(renderer, options);
      const held = slot.current();
      if (!held) throw new Error('There is no picture yet. Create a scene first.');
      const bundle: SceneBundle = { version: 1, scene: structuredClone(scene), source: { kind: held.kind, dataUrl: await blobToDataUrl(held.blob) } };
      if (format === 'html') return new Blob([buildHtml(bundle, playerSource)], { type: 'text/html' });
      if (format === 'scene') return new Blob([JSON.stringify(bundle)], { type: 'application/json' });
      throw new Error(`Unknown format "${format}". Use png, gif, video, html or scene.`);
    },

    describe() {
      return {
        looks: LOOKS.map((l) => ({ id: l.id, label: l.label })),
        ditherModes: DITHER_MODES,
        palettes: PRESET_PALETTES,
        builtInEffects: BUILTIN_EFFECTS.map((e) => ({ name: e.name, params: e.params })),
        loopSeconds: loopSeconds(scene),
        effectContract: EFFECT_CONTRACT,
        sceneFields: {
          'motion.kind': 'none | drift | flow', 'motion.amount': '0 to 0.2', 'motion.speed': '0 to 4',
          'dither.grid': 'whole number 16 to 1024 (pixels across)', 'dither.strength': '0 to 1', 'dither.animate': '0 to 1',
          'dither.cell': '2 to 32 (halftone dot size)', 'dither.angle': '0 to 180 (halftone)',
          'palette': '{kind:"preset",name} | {kind:"custom",colors:["#rrggbb",...2 to 16]} | {kind:"auto",count:2 to 16}',
          'tone.brightness': '-1 to 1', 'tone.contrast': '-1 to 1',
          'effects[]': '{name, glsl, params:[{label,min,max,value}] up to 4, intensity 0 to 1, enabled}; at most 8',
        },
      };
    },
  };

  async function guarded(work: () => Promise<SceneResult>) {
    try {
      const result = await work();
      if (!result.ok) report(result.errors.join(' '));
    } catch (err) {
      report(err instanceof Error ? err.message : String(err));
    }
  }

  async function useFile(file: File) {
    const kind = kindOfFile(file.type, file.name);
    if (kind === 'unsupported') { report(UNSUPPORTED_MESSAGE); return; }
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
    await guarded(async () => api.loadBlob(await (await fetch('./sample.jpg')).blob(), 'image', 'sample.jpg'));
  }

  picker.addEventListener('change', () => {
    const file = picker.files?.[0];
    if (file) void useFile(file);
    picker.value = '';
  });
  window.addEventListener('dragover', (e) => { e.preventDefault(); stage.classList.add('dragging'); });
  window.addEventListener('dragleave', () => stage.classList.remove('dragging'));
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    stage.classList.remove('dragging');
    const file = e.dataTransfer?.files[0];
    if (file) void useFile(file);
  });
  dropZone.addEventListener('click', (e) => {
    // Clicking the message over a picture dismisses it.
    if (hasSource && e.target === dropZone) dropZone.hidden = true;
  });

  // --- render loop ----------------------------------------------------------
  // The canvas takes the picture's own shape, so nothing is cropped on screen
  // or in a saved PNG.
  function fit() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const box = stage.getBoundingClientRect();
    const size = containSize(box.width, box.height, sourceShape.width, sourceShape.height);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    renderer.resize(size.width * ratio, size.height * ratio);
  }
  new ResizeObserver(fit).observe(stage);
  fit();

  const frame = (now: number) => {
    if (hasSource) renderer.render(now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  apply(LOOKS[0].apply(scene));
  buildPanel();

  const agentToken = new URLSearchParams(location.hash.slice(1)).get('agent');
  if (agentToken) connectAgent(agentToken, api, (text) => { agentStatus.textContent = text; });
}

if (new URLSearchParams(location.search).has('selftest')) void selfTest();
else playground();
