/**
 * The scene inside a chat, for apps that draw a tool's interface (MCP Apps).
 * It runs in a sandboxed frame with no network: the scene arrives in a message
 * from the app, plays here, and its controls go back as tool calls.
 */
import { FRAME_RATE, createRuntime, loadMedia, resolvePalette, type Scene, type SceneBundle } from '@vibe-curator/engine';
import { liftFor, meanLight, needsLight, probeScene } from './light';
import { LOOKS, isLookTone, lookWorn } from './looks';
import { button, el, slider } from './ui';

type Msg = { id?: number; method?: string; params?: Record<string, unknown>; result?: unknown; error?: { message?: string } };
let nextId = 1;
const waiting = new Map<number, { done(v: unknown): void; fail(e: Error): void }>();
const send = (m: object) => window.parent.postMessage({ jsonrpc: '2.0', ...m }, '*');
const request = <T>(method: string, params: object) => new Promise<T>((done, fail) => { const id = nextId++; waiting.set(id, { done: done as (v: unknown) => void, fail }); send({ id, method, params }); });

const note = el('p', { className: 'note', textContent: 'Waiting for the scene…' });
note.setAttribute('role', 'status');
const canvas = el('canvas', {});
const looks = el('div', { className: 'chips' });
const knobs = el('div', { className: 'knobs' });
const words = el('input', { type: 'text', placeholder: 'Ask for a change: warmer light, more fog…' });
words.setAttribute('aria-label', 'Ask for a change');
// Not a form: the frame a chat gives us may refuse to submit one.
words.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); void ask(); } });
const actions = el('div', { className: 'chips' });
document.body.append(canvas, note, looks, knobs, el('div', { class: 'ask' }, [words, button('Send', () => void ask())]), actions);

let runtime: ReturnType<typeof createRuntime> | null = null;
let bundle: SceneBundle | null = null;

async function tool(name: string, args: object): Promise<string> {
  const r = await request<{ isError?: boolean; content?: Array<{ type: string; text?: string }> }>('tools/call', { name, arguments: args });
  const text = (r.content ?? []).map((c) => c.text ?? '').join('\n');
  if (r.isError) throw new Error(text);
  return text;
}
const say = (err: unknown) => { note.textContent = err instanceof Error ? err.message : String(err); };

async function ask() {
  const text = words.value.trim();
  if (!text) return;
  try { await request('ui/message', { role: 'user', content: { type: 'text', text } }); words.value = ''; }
  catch { note.textContent = 'This app does not let the scene write in the chat. Type it there instead.'; }
}

let timer = 0;
/** Show a change at once, and tell the studio when the hand has stopped. */
function change(next: Scene, patch: object) {
  if (!runtime || !bundle || !runtime.setScene(next).ok) return;
  bundle.scene = next;
  clearTimeout(timer);
  timer = window.setTimeout(() => { tool('adjust_shown', { of: next.source.ref, patch }).then(() => { note.textContent = ''; }, say); }, 350);
}

/** Put a look on, lifting a dark picture for the looks that need it, as the studio does. */
let lift: Scene['tone'] | null = null;
function wear(look: (typeof LOOKS)[number], on: Scene): Scene {
  const lifted = isLookTone(on.tone) || (lift && JSON.stringify(on.tone) === JSON.stringify(lift));
  const next = look.apply(lifted ? { ...on, tone: { brightness: 0, contrast: 0 } } : on);
  lift = null;
  if (!runtime || !needsLight(next) || !runtime.setScene(probeScene(next)).ok) return next;
  runtime.render(performance.now() / 1000);
  lift = liftFor(meanLight(runtime.renderer.readGrid()), resolvePalette(next.palette).length);
  return lift ? { ...next, tone: { ...lift } } : next;
}

function draw() {
  const scene = bundle!.scene;
  const worn = lookWorn(scene);
  looks.replaceChildren(...LOOKS.map((l) => {
    const b = button(l.label, () => { const n = wear(l, bundle!.scene); change(n, { dither: n.dither, palette: n.palette, effects: n.effects, ...(n.tone ? { tone: n.tone } : {}) }); draw(); });
    b.setAttribute('aria-pressed', String(l.id === worn));
    b.title = l.help;
    return b;
  }));
  knobs.replaceChildren(...(scene.generator?.params ?? []).map((p, i) => slider(p.label, { min: p.min, max: p.max, step: (p.max - p.min) / 100 || 0.01, value: p.value, format: (v) => String(Math.round(v * 100) / 100) }, (v) => {
    const n = structuredClone(bundle!.scene);
    n.generator!.params[i].value = v;
    change(n, { generator: { params: n.generator!.params } });
  })));
  actions.replaceChildren(
    button('Make it my new tab', async () => { note.textContent = 'Handing it to Chrome…'; try { note.textContent = await tool('use_as_new_tab', {}); } catch { note.textContent = 'Chrome needs one more step.'; words.value = 'Put this scene on my new tab'; void ask(); } }),
    button('Open the full studio', async () => { try { await tool('open_studio', {}); } catch (err) { say(err); } }),
  );
}

async function show(b: SceneBundle) {
  bundle = b;
  try {
    runtime ??= createRuntime(canvas);
    runtime.setMedia(await loadMedia(b.source));
    const ok = runtime.setScene(b.scene);
    if (!ok.ok) throw new Error(ok.errors.join('; '));
    fit();
    note.textContent = '';
    draw();
  } catch (err) { say(err); }
}
function fit() {
  if (!runtime) return;
  const w = canvas.clientWidth, k = Math.min(2, devicePixelRatio || 1);
  runtime.renderer.resize(w * k, w * k * 9 / 16);
}
new ResizeObserver(() => { fit(); send({ method: 'ui/notifications/size-changed', params: { width: document.documentElement.clientWidth, height: document.body.offsetHeight } }); }).observe(document.body);
let last = -Infinity;
const frame = (now: number) => {
  if (runtime && bundle && now - last >= 1000 / FRAME_RATE[bundle.scene.quality ?? 'balanced'] - 2) { last = now; runtime.render(now / 1000); }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);

const theme = (ctx: { theme?: string } | undefined) => { if (ctx?.theme) document.documentElement.style.colorScheme = ctx.theme; };
window.addEventListener('message', (e) => {
  if (e.source !== window.parent) return;
  const m = e.data as Msg;
  if (!m || typeof m !== 'object') return;
  if (m.method === undefined) {
    const w = waiting.get(m.id ?? -1);
    if (w) { waiting.delete(m.id!); if (m.error) w.fail(new Error(m.error.message ?? 'The app refused.')); else w.done(m.result); }
    return;
  }
  if (m.method === 'ui/notifications/tool-result') {
    const b = (m.params as { _meta?: Record<string, unknown> })?._meta?.['vibe-curator/bundle'] as SceneBundle | undefined;
    if (b) void show(b); else note.textContent = 'The scene is playing in the studio.';
  } else if (m.method === 'ui/notifications/host-context-changed') theme(m.params as { theme?: string });
  else if (m.id !== undefined) { if (m.method === 'ui/resource-teardown') { runtime?.dispose(); runtime = null; } send({ id: m.id, result: {} }); }
});
void request<{ hostContext?: { theme?: string } }>('ui/initialize', { protocolVersion: '2026-01-26', appInfo: { name: 'vibe-curator', version: '2.1.0' }, clientInfo: { name: 'vibe-curator', version: '2.1.0' }, appCapabilities: { availableDisplayModes: ['inline', 'fullscreen'] }, capabilities: {} })
  .then((r) => { theme(r.hostContext); send({ method: 'ui/notifications/initialized', params: {} }); }).catch(say);
