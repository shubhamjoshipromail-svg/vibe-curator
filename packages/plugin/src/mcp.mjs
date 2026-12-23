/**
 * The tools an agent sees, spoken over the Model Context Protocol.
 * Each tool is a thin wrapper: the work happens in the preview tab.
 */
import { existsSync, mkdirSync, readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGE = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.bmp', '.svg', '.heic', '.heif'];
/** Browsers cannot show these; an iPhone saves them by default. */
const HEIC = ['.heic', '.heif'];

/** Turn an iPhone photo into a JPEG with the tool macOS ships. Returns the new file, or null when this machine cannot. */
export async function heicToJpeg(path) {
  if (process.platform !== 'darwin') return null;
  const out = join(mkdtempSync(join(tmpdir(), 'vibe-photo-')), `${basename(path, extname(path))}.jpg`);
  return new Promise((done) => execFile('sips', ['-s', 'format', 'jpeg', '-Z', '3000', path, '--out', out], (err) => done(err || !existsSync(out) ? null : out)));
}
const VIDEO = ['.mp4', '.webm', '.mov', '.m4v'];
const AUDIO = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.opus'];
const EXT_OF = { 'image/png': '.png', 'image/gif': '.gif', 'video/webm': '.webm', 'video/mp4': '.mp4', 'text/html': '.html', 'application/json': '.vibe.json' };
const FORMATS = ['png', 'gif', 'video', 'clip', 'html', 'scene'];

/** How to lead a person through it in chat. Sent with the handshake and printed by `vibe-curator tools`. */
export const FIRST_CONVERSATION = [
  'Vibe Curator: the person describes a scene, you draw it as code, it plays live in a browser tab on their machine, and it can become their new tab. Lead them through it in the chat; they should never have to read documentation.',
  '1. Ask what they want to see, in one question. Offer two or three ideas if they have none. If they gave a picture or clip instead, use create_scene.',
  '   If you have a browser or preview pane of your own that they can see, call open_studio with in_agent first and open the address there. In an app that can show a tool\'s interface in the chat, call show_scene when the scene is ready.',
  '   For a painted or photographic picture, make it with your own image tool if you have one (Codex, ChatGPT and Antigravity do, on the plan the person already has), wide and with no text in it, then create_scene with the file it saved. If you have none, draw the scene as code.',
  '2. Call get_guide (topic scene, or picture) once and follow its rules. Write the scene with create_generated_scene, with its palette in the same call. It is on their screen at once, so tell them they can watch it take shape.',
  '3. Every tool that changes the scene sends back one picture with four moments of it, so do not take a screenshot after each change. Check movement direction, reflections, that the frame is full and that the subject stays in view. List everything wrong, then fix all of it in one edit_generated_scene call. Repeat until you find nothing; do not polish what is already right.',
  '4. Tell them it is ready, in one or two sentences, and ask what to change. Apply a change to the picture with edit_generated_scene, which replaces only the lines involved (never rewrite the whole scene for a small change), and a change to the look, colours or sound with update_scene.',
  '5. Ask where it should live, then do it: use_as_new_tab for the Chrome new tab; export_scene html and open it in an app window for the desktop; export_scene clip for a short video made for posting (pass the sentence they gave you as `caption`), or gif for a loop. Guide any step only they can do (installing the extension) one instruction at a time.',
  '6. Then call wait_for_person: they can type to you in the studio itself.',
  'Never describe a result you have not looked at. Nothing is uploaded and no key is needed; do not ask for one. generate_image, generate_music and direct_scene are only for a person who already added a key.',
].join('\n');

const NO_EXTENSION = (folder) => [
  'The Vibe Curator extension did not answer, so the new tab is unchanged. It has to be version 0.2.0 or newer, in Chrome, in the same profile as the preview tab. Guide the person through it, one step at a time:',
  '',
  'If you can, read the version on the store page below. If it is older than 0.2.0, or you cannot tell, go straight to B, which always works.',
  '',
  'A. From the Chrome Web Store (one click). Have them open',
  '   https://chromewebstore.google.com/detail/vibe-curator/niamjnjkmfnlpcejieffodipboacfdnm',
  '   and press "Add to Chrome". Then call use_as_new_tab again. If it still does not answer, the version on the Vibe Curator card at chrome://extensions is probably older than 0.2.0: use B.',
  '',
  'B. The same extension from this folder (once; nothing to build):',
  '   1. If the store version is installed, they switch it off at chrome://extensions, so only one extension owns the new tab.',
  '   2. There, they switch on Developer mode (top right), press "Load unpacked", and choose the folder',
  `      ${folder}`,
  '   3. You call use_as_new_tab again. The studio finds it by itself; no id is needed.',
  '',
  'If they have the extension but it still does not answer: export_scene with format "scene", then they open a new tab, press "Use a scene file" and pick that file.',
  'If the preview tab is not in Chrome, open its address in Chrome first. The first new tab may show a Chrome notice asking whether to keep the change: they press "Keep it".',
].join('\n');

export function kindOfPath(path) {
  const ext = extname(path).toLowerCase();
  if (IMAGE.includes(ext)) return 'image';
  if (VIDEO.includes(ext)) return 'video';
  if (ext === '.json') return 'scene';
  return null;
}

const obj = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });

/** The scene inside the chat, for apps that can show it (the MCP Apps extension). One self-contained file, no network. */
const UI = 'io.modelcontextprotocol/ui';
const UI_MIME = 'text/html;profile=mcp-app';
const UI_URI = 'ui://vibe-curator/scene';
const uiPage = () => {
  const file = ['../web/inline.html', '../../playground/public/inline.html'].map((p) => fileURLToPath(new URL(p, import.meta.url))).find((p) => existsSync(p));
  return file ? readFileSync(file, 'utf8') : null;
};
/** Only the scene in the chat calls this, for its sliders; it is never offered to the model. */
const ADJUST = {
  name: 'adjust_shown', description: 'Used by the scene shown in the chat to apply its own controls.',
  inputSchema: { type: 'object', properties: { of: { type: 'string' }, patch: { type: 'object' } }, required: ['of', 'patch'], additionalProperties: false },
  _meta: { ui: { resourceUri: UI_URI, visibility: ['app'] } },
};

export const TOOLS = [
  { name: 'open_studio',
    description: 'Open the studio, a page on this machine where the person watches the scene, moves its sliders and types to you. If you have a browser or preview pane of your own that the person can see, call this first with `in_agent` true and open the address it returns there, so they never leave your window. Otherwise it opens in their Chrome.',
    inputSchema: obj({ in_agent: { type: 'boolean', description: 'True to get the address for your own browser instead of opening Chrome.' } }) },
  { name: 'create_scene',
    description: 'Start a scene and show it in the preview tab (opened in the browser if needed). Give either `path` (an image, a video, or a saved .vibe.json scene file on this machine) or `builtin` (an animated scene that needs no file: living-koi, drifting-cloud or blooming-flower). Returns the scene document. Call get_guide first if you have not seen the looks and fields.',
    inputSchema: obj({ path: { type: 'string', description: 'Absolute path to the file.' }, builtin: { type: 'string', description: 'A built-in animated scene, instead of a file.' }, look: { type: 'string', description: 'Optional starting look id from get_guide, e.g. "bayer-1bit" or "dusk".' } }) },
  { name: 'create_generated_scene',
    description: 'Start a scene whose whole picture is drawn by code you write: one GLSL function `vec4 scene(vec2 uv)`. No file is needed. Use this when the person describes something to see (koi in a pond, a flower blooming, rain on a city) rather than giving a picture. Read `generatedSceneContract` in get_guide first: it has the rules and what makes one good. The code is compiled first; on failure you get the compiler log and nothing changes. Sending the same `name` again replaces the code and keeps the look, colours and sound, so refine in place: screenshot, judge it honestly, improve, repeat.',
    inputSchema: obj({
      name: { type: 'string', description: 'Short title, e.g. "Koi pond".' }, glsl: { type: 'string', description: 'vec4 scene(vec2 uv) and any helpers.' },
      params: { type: 'array', description: 'Up to 4 sliders, read in the code as uP0..uP3.', items: obj({ label: { type: 'string' }, min: { type: 'number' }, max: { type: 'number' }, value: { type: 'number' } }, ['label', 'min', 'max', 'value']) },
      look: { type: 'string', description: 'Optional starting look id from get_guide. Defaults to cinematic (fine grain, the scene\'s own colours). Giving a look starts afresh instead of refining.' },
      palette: { type: 'array', items: { type: 'string' }, description: 'The 8 to 16 hex colours the picture is reduced to, darks to lights plus each accent (every lamp, sail or flower that must stay vivid). Give it with the first draft.' } }, ['name', 'glsl']) },
  { name: 'edit_generated_scene',
    description: 'Change the open generated scene a little without rewriting it: replace pieces of its code. Use this for every follow-up ("smaller glows", "warmer lights", "slower water"); resend the whole scene only for a different picture. Read the code first with get_scene (generator.glsl). Each `find` must be copied exactly and match one place only. The result is compiled first; if an edit does not fit or does not compile, nothing changes and you are told why. Sliders, look, colours and sound are kept.',
    inputSchema: obj({ edits: { type: 'array', description: 'Replacements, applied in order.', items: obj({ find: { type: 'string', description: 'Text exactly as it is in the code, long enough to appear once.' }, replace: { type: 'string' } }, ['find', 'replace']) },
      sliders: { type: 'object', description: 'Sliders to move, by label: {"Snowfall": 0.75}. Can be sent with edits or alone.' },
      palette: { type: 'array', items: { type: 'string' }, description: 'The whole new palette, 2 to 16 hex colours, when the edit changes a colour. A colour that is not in the palette cannot show.' } }) },
  { name: 'get_scene', description: 'Return the current scene document. For a generated scene its code is in generator.glsl.', inputSchema: obj({}) },
  { name: 'update_scene',
    description: 'Change the scene with a JSON merge patch: send only the fields to change, e.g. {"dither":{"mode":"atkinson","grid":240},"tone":{"brightness":0.3}}. Arrays replace whole. If anything is out of range nothing changes and every problem is listed.',
    inputSchema: obj({ patch: { type: 'object', description: 'Partial scene document.' } }, ['patch']) },
  { name: 'add_effect',
    description: 'Add a shader effect you wrote to the scene. It is compiled first; on failure you get the compiler log and the scene is unchanged, so fix and resend. Sending an effect with a name already in the scene replaces it. Read the effect contract in get_guide before writing one.',
    inputSchema: obj({
      name: { type: 'string' }, glsl: { type: 'string', description: 'One GLSL function: vec4 effect(vec2 uv, vec4 src)' },
      params: { type: 'array', description: 'Up to 4 sliders, read in the shader as uP0..uP3.', items: obj({ label: { type: 'string' }, min: { type: 'number' }, max: { type: 'number' }, value: { type: 'number' } }, ['label', 'min', 'max', 'value']) },
      intensity: { type: 'number', description: '0 to 1, default 1.' } }, ['name', 'glsl']) },
  { name: 'set_music',
    description: 'Attach a music file from this machine to the scene (mp3, wav, ogg, m4a, aac, flac, opus), or leave `path` out to remove the music. Volumes and the synthesised ambience are scene fields: see `audio` in get_guide. Sound plays only after the person presses Start sound in the tab; you cannot start it for them.',
    inputSchema: obj({ path: { type: 'string', description: 'Absolute path to the audio file. Omit to remove the music.' } }) },
  { name: 'screenshot', description: 'Return a PNG of the scene as it looks right now. The tools that change a scene already send a picture back, so this is for a closer look or for later. `frames` gives four moments in one picture instead.', inputSchema: obj({ frames: { type: 'boolean', description: 'Four moments, up to a minute apart, in one picture.' } }) },
  { name: 'export_scene',
    description: 'Save the scene to a file. Formats: png (still), gif (loop), video (loop, WebM or MP4 depending on the browser; takes as long as the clip), html (one self-contained page that plays the scene), scene (.vibe.json, reopenable with create_scene and usable in the playground), clip (a 12-second MP4 or WebM made for posting, tall or near square to fit the scene: `caption` types on, the scene plays, the look flips through three dithers; takes 12 seconds).',
    inputSchema: obj({ format: { type: 'string', enum: FORMATS }, path: { type: 'string', description: 'Where to save. The right ending is added. Defaults to the current folder.' },
      seconds: { type: 'number', description: 'Loop length for gif and video. The ends dissolve into each other, so match it to the main movement (one turn of a beam, one crossing) or a faint second copy shows at the seam.' }, caption: { type: 'string', description: 'For clip: the sentence the person described the scene with. It is typed on at the top.' }, fps: { type: 'number' }, scale: { type: 'number', description: 'Whole-number enlargement of the pixel grid.' } }, ['format']) },
  { name: 'save_project',
    description: 'Save the scene into the person\'s library in the preview tab (kept in that browser on this machine), so it appears under Your projects. Saving again updates it; `copy` saves a separate copy. To get a file on disk use export_scene instead.',
    inputSchema: obj({ name: { type: 'string' }, copy: { type: 'boolean' } }) },
  { name: 'list_projects', description: 'List the scenes saved in the person\'s library: id, name, tags, folder.', inputSchema: obj({}) },
  { name: 'open_project', description: 'Open a saved scene from the library by its id.', inputSchema: obj({ id: { type: 'string' } }, ['id']) },
  { name: 'generate_image',
    description: 'Only for a person who added a key of their own. If you can make images yourself, do that and use create_scene; otherwise draw the scene as code. Makes a source picture from a description and opens it. This runs in the preview tab on the person\'s own OpenAI or Gemini key and costs them about a cent; get_guide\'s `generation.image` is null when no key is set up, and then this fails. Use it only when the person asks for a picture they do not have.',
    inputSchema: obj({ prompt: { type: 'string', description: 'What the picture shows.' }, style: { type: 'string', description: 'Art direction, e.g. "Cinematic digital art", "Pixel art", "Photograph".' } }, ['prompt']) },
  { name: 'generate_music',
    description: 'Make about 30 seconds of looping music from a description and attach it to the scene. Runs on the person\'s own Gemini or ElevenLabs key (a few cents); `generation.music` in get_guide is null when none is set up. Instrumental unless the description asks for singing.',
    inputSchema: obj({ prompt: { type: 'string', description: 'Mood, instruments, tempo.' } }, ['prompt']) },
  { name: 'direct_scene',
    description: 'Have a model that can see look at the open picture, place living effects (rain, flame sway, light flicker) where they belong, and choose an ambience. Runs on the person\'s own key; needs `generation.text`. If you can see the screenshot yourself you can do the same with update_scene at no cost to them.',
    inputSchema: obj({ hint: { type: 'string', description: 'Optional wish, e.g. "a stormy night".' } }) },
  { name: 'use_as_new_tab',
    description: 'Make the open scene the person\'s Chrome new tab, by handing it to the Vibe Curator extension in the same browser as the preview tab. Nothing leaves the machine. If the extension is missing or too old you get the exact steps to guide the person through; follow them one at a time. A new tab is silent: sound is left behind.',
    inputSchema: obj({ extension_id: { type: 'string', description: 'Rarely needed. The store extension and the copy built from this repository are found by themselves. Only for a build with another key: the 32-letter ID on its card at chrome://extensions. Remembered once given.' } }) },
  { name: 'show_scene',
    description: 'Show the open scene playing inside the chat, with its sliders and looks, in apps that can draw a tool\'s interface (Claude Desktop, ChatGPT, VS Code and others). Call it once a scene is worth seeing. In other apps it only returns the studio\'s address.',
    inputSchema: obj({}), _meta: { ui: { resourceUri: UI_URI }, 'ui/resourceUri': UI_URI } },
  { name: 'wait_for_person',
    description: 'Wait for the person to type in the studio\'s "Ask your agent" box and return their words. Use it after you hand a scene over: do what they ask, then wait again. It returns after `seconds` with nothing if they are quiet; stop after about five quiet minutes and tell them to say so in the chat when they want more.',
    inputSchema: obj({ seconds: { type: 'number', description: '1 to 100. Default 50, which fits every agent\'s time limit.' },
      said: { type: 'string', description: 'One line for the person about what you just did. It appears in the studio, where they are looking.' } }) },
  { name: 'get_guide', description: 'Return the looks, dither modes, palettes, built-in effects, the allowed range of every scene field, and the contract for writing effects.', inputSchema: obj({ topic: { type: 'string', enum: ['scene', 'picture'], description: '`scene` when you will draw it as code, `picture` when they gave you an image or clip. Leaves out what the other needs.' } }) },
];

const text = (t) => ({ content: [{ type: 'text', text: t }] });
const failure = (t) => ({ content: [{ type: 'text', text: t }], isError: true });
/** The scene without the code of effects that are off: ten of them would bury everything else. */
const readable = (scene) => (Array.isArray(scene?.effects)
  ? { ...scene, effects: scene.effects.map((e) => { if (e.enabled) return e; const { glsl, ...rest } = e; return rest; }) } : scene);
/** What a tool that changed the scene sends back. The code of a generated scene is left out: whoever sent it has it. */
const changed = (scene, keepCode = false) => {
  if (!scene) return scene;
  const out = { ...scene };
  if (out.generator && !keepCode) out.generator = { ...out.generator, glsl: '(as you sent it; get_scene returns it)' };
  if (Array.isArray(out.effects)) {
    const off = out.effects.filter((e) => !e.enabled).map((e) => e.name);
    out.effects = out.effects.filter((e) => e.enabled);
    if (off.length) out.effectsThatAreOff = off.join(', ');
  }
  return out;
};
const sceneReply = (r, note) => (r.ok ? text(`${note}\n${JSON.stringify(readable(r.scene), null, 2)}`) : failure(`Nothing was changed. Fix these and try again:\n${r.errors.join('\n')}`));

/** The released extension, ready to load: nothing to build. */
const EXTENSION = resolve(dirname(fileURLToPath(import.meta.url)), '../extension');

export function createMcp(bridge, { cwd = process.cwd(), extension = EXTENSION, toJpeg = heicToJpeg } = {}) {
  /** A changed scene together with four moments of it, so looking does not take another call. */
  const showing = async (r, note) => {
    if (!r.ok) return sceneReply(r, note);
    const scene = { ...r, scene: changed(r.scene) };
    let look = null;
    try { look = await bridge.send('frames'); } catch { /* the change stands; the agent can still ask for a screenshot */ }
    if (!look?.base64) return sceneReply(scene, `${note}\nTake a screenshot to check it.`);
    const reply = sceneReply(scene, `${note}\nThe picture shows it now, 0.4 s, 18 s and 61 s from now (four moments of a clip). Look at it before you say anything about it.\nMeasured: ${look.notes || 'nothing unusual.'}`);
    reply.content.push({ type: 'image', data: look.base64, mimeType: look.mime });
    return reply;
  };
  /** Put new colours on in the same call. Colours that are not valid do not undo the drawing. */
  const withPalette = async (r, palette) => {
    if (!r.ok || !Array.isArray(palette)) return { result: r, note: '' };
    const coloured = await bridge.send('patch', { patch: { palette: { kind: 'custom', colors: palette } } });
    return coloured.ok ? { result: coloured, note: '' } : { result: r, note: `\nIts palette was not used: ${coloured.errors.join('; ')}` };
  };
  let owed = false; // the person asked for something in the studio and has not been told it is done
  let drawsUi = false;
  const calls = new Map(); // running waits by message id, so a cancelled one gives the words back
  const tools = {
    async open_studio({ in_agent }) {
      if (in_agent) return text(`The studio is at ${bridge.studioForAgent()}\nOpen that address, all of it, in your own browser or preview pane now, then carry on. Nothing else will be opened. If you have no browser the person can see, call open_studio without in_agent.`);
      await bridge.moveToChrome?.();
      return text(`The studio is open in the person's browser: ${bridge.url}`);
    },
    async show_scene() {
      const bundle = await bridge.send('bundle');
      return { content: [{ type: 'text', text: `The scene "${bundle.meta?.name ?? 'Untitled'}" is shown in the chat if this app can draw it. If the person cannot see it there, it is in the studio: ${bridge.url}` }], _meta: { 'vibe-curator/bundle': bundle } };
    },
    async adjust_shown({ of, patch }) {
      const now = await bridge.send('get_scene');
      if (now.scene?.source?.ref !== of) return failure('This is an earlier scene. The one open in the studio is different now.');
      const r = await bridge.send('patch', { patch });
      return r.ok ? text('Applied.') : failure(r.errors.join('; '));
    },
    async wait_for_person({ seconds, said }, signal) {
      const line = String(said ?? '').trim() || (owed ? 'Done. Anything else?' : '');
      owed = false;
      if (line) await bridge.send('say', { text: line }).catch(() => { /* the studio is closed; they can read the chat */ });
      const words = await bridge.nextAsk(Math.min(100, Math.max(1, Number(seconds) || 50)) * 1000, signal);
      if (!words) return text('Nothing typed yet. Wait again if they are still working in the studio.');
      owed = true;
      return { ...text(`The person typed this in the studio:\n\n${words}\n\nTreat it as if they had said it in the chat. They may also have moved sliders: get_scene has the scene as it is now. When you are done, call wait_for_person again with "said": one line about what you did.`), _meta: { asked: words } };
    },
    async create_scene({ path, builtin, look }) {
      if (builtin) return showing(await bridge.send('open_builtin', { ref: String(builtin), look }), `Scene created. Preview: ${bridge.url}`);
      if (!path) return failure('Give either `path` (an image, video or .vibe.json file) or `builtin` (living-koi, drifting-cloud or blooming-flower).');
      const kind = kindOfPath(String(path));
      if (!kind) return failure('That file type is not supported. Use an image, a video or a .vibe.json scene file.');
      const file = resolve(cwd, String(path));
      if (!existsSync(file)) return failure(`No file at ${file}`);
      if (kind === 'scene') {
        const { readFileSync } = await import('node:fs');
        let bundle;
        try { bundle = JSON.parse(readFileSync(file, 'utf8')); } catch { return failure('That file is not a Vibe Curator scene file.'); }
        return showing(await bridge.send('open_bundle', { bundle }), `Scene opened. Preview: ${bridge.url}`);
      }
      let shown = file;
      if (HEIC.includes(extname(file).toLowerCase())) {
        shown = await toJpeg(file);
        if (!shown) return failure('Browsers cannot show HEIC photos and this machine has no converter I can use. Convert it to JPEG first, then give me that file.');
      }
      const r = await bridge.send('load', { fileUrl: bridge.offerFile(shown), kind, name: basename(file), look, ref: file });
      return showing(r, `Scene created${kind === 'image' ? ', drifting gently' : ''}. Preview: ${bridge.url}${kind === 'image' ? '\nTo bring it further to life, add living effects where they belong in the picture (rain in a sky, sway in a flame), or an effect you write.' : ''}`);
    },
    async get_scene() { const r = await bridge.send('get_scene'); return sceneReply(r.ok ? { ...r, scene: changed(r.scene, true) } : r, 'Current scene:'); },
    async update_scene({ patch }) {
      if (typeof patch !== 'object' || patch === null) return failure('Put the fields to change inside "patch", for example {"patch":{"tone":{"brightness":0.3}}}.');
      return showing(await bridge.send('patch', { patch }), 'Scene updated.');
    },
    async add_effect(effect) { return showing(await bridge.send('add_effect', { effect }), `Effect "${effect.name}" added.`); },
    async set_music({ path }) {
      if (!path) { await bridge.send('set_music', {}); return text('Music removed.'); }
      if (!AUDIO.includes(extname(String(path)).toLowerCase())) return failure(`That is not an audio file this can use. Use one of: ${AUDIO.join(', ')}.`);
      const file = resolve(cwd, String(path));
      if (!existsSync(file)) return failure(`No file at ${file}`);
      const r = await bridge.send('set_music', { fileUrl: bridge.offerFile(file), name: basename(file) });
      return text(`Music set to ${r.music}. It plays once the person presses Start sound in the tab.`);
    },
    async create_generated_scene({ name, glsl, params, look, palette }) {
      if (!String(glsl ?? '').trim()) return failure('Give the scene\'s code in `glsl`: one function `vec4 scene(vec2 uv)`.');
      const r = await bridge.send('create_generated', { generated: { name: String(name ?? 'Generated scene'), glsl: String(glsl), params: Array.isArray(params) ? params : [] }, ...(look ? { look: String(look) } : {}) });
      const { result, note } = await withPalette(r, palette);
      return showing(result, `Generated scene is running. Preview: ${bridge.url}${note}`);
    },
    async edit_generated_scene({ edits, sliders, palette }) {
      const moves = sliders && typeof sliders === 'object' && Object.keys(sliders).length ? sliders : null;
      if ((!Array.isArray(edits) || !edits.length) && !moves) return failure('Give `edits`: a list of {"find":"text copied from the code","replace":"what to put there"}. Read the code with get_scene first.');
      const { result, note } = await withPalette(await bridge.send('edit_generated', { edits: Array.isArray(edits) ? edits : [], ...(moves ? { sliders: moves } : {}) }), palette);
      return showing(result, `Edited; the rest of the scene is untouched.${note}`);
    },
    async save_project({ name, copy }) {
      const r = await bridge.send('save_project', { name, copy: Boolean(copy) });
      return text(`Saved "${r.name}" to the library (id ${r.id}).`);
    },
    async list_projects() { return text(JSON.stringify(await bridge.send('list_projects'), null, 2)); },
    async open_project({ id }) { return showing(await bridge.send('open_project', { id: String(id) }), `Project opened. Preview: ${bridge.url}`); },
    async screenshot({ frames }) {
      if (frames) {
        const f = await bridge.send('frames');
        return { content: [{ type: 'image', data: f.base64, mimeType: f.mime }, ...(f.notes ? [{ type: 'text', text: f.notes }] : [])] };
      }
      const shot = await bridge.send('screenshot');
      return { content: [{ type: 'image', data: shot.base64, mimeType: shot.mime }] };
    },
    async export_scene({ format, path, seconds, fps, scale, caption }) {
      if (!FORMATS.includes(format)) return failure(`Unknown format "${format}". Use one of: ${FORMATS.join(', ')}.`);
      const options = Object.fromEntries(Object.entries({ seconds, fps, scale }).filter(([, v]) => typeof v === 'number'));
      if (format === 'clip' && String(caption ?? '').trim()) options.caption = String(caption).trim();
      const out = await bridge.send('export', { format, options }, 180_000);
      const ext = EXT_OF[out.mime] ?? `.${format}`;
      let target = resolve(cwd, path ? String(path) : `vibe-${Date.now()}`);
      if (!target.toLowerCase().endsWith(ext)) target = target.replace(/\.(png|gif|webm|mp4|html|json|video|scene|clip)$/i, '') + ext;
      mkdirSync(dirname(target), { recursive: true });
      const bytes = Buffer.from(out.base64, 'base64');
      writeFileSync(target, bytes);
      return text(`Saved ${target} (${bytes.length} bytes, ${out.mime}).`);
    },
    async generate_image({ prompt, style }) {
      if (!String(prompt ?? '').trim()) return failure('Give a `prompt` describing the picture.');
      return sceneReply(await bridge.send('generate_image', { prompt: String(prompt), ...(style ? { style: String(style) } : {}) }, 180_000), `Picture made and opened as a new scene. Preview: ${bridge.url}`);
    },
    async generate_music({ prompt }) {
      if (!String(prompt ?? '').trim()) return failure('Give a `prompt` describing the music.');
      const r = await bridge.send('generate_music', { prompt: String(prompt) }, 300_000);
      return text(`Music made with ${r.provider} and attached as ${r.music}. It plays after the person presses Start sound.`);
    },
    async direct_scene({ hint }) {
      const r = await bridge.send('direct_scene', hint ? { hint: String(hint) } : {}, 180_000);
      return text(`${r.rationale}\nPlaced ${r.living} living effects; ambience: ${r.ambience}. Take a screenshot to check them.`);
    },
    async use_as_new_tab({ extension_id }) {
      if (extension_id !== undefined && !/^[a-p]{32}$/.test(String(extension_id))) return failure('extension_id is the 32-letter ID on the extension\'s card at chrome://extensions (letters a to p only). Ask the person to copy it again.');
      const hand = () => bridge.send('new_tab', extension_id ? { extensionId: String(extension_id) } : {});
      let r = await hand();
      // The extension answers only in Chrome. If the studio is in the agent's own browser, take the scene there and ask again.
      if (!r.ok && r.reason === 'unreachable' && (await bridge.moveToChrome?.())) r = await hand();
      if (r.ok) return text('Done: the scene is their new tab now. Ask them to open a new tab to see it. It is kept on this device and plays without sound.');
      return failure(r.reason === 'refused' ? `The extension refused the scene: ${r.message}` : NO_EXTENSION(extension));
    },
    async get_guide({ topic }) {
      const { effectContract, generatedSceneContract, treatments, livingEffects, ...rest } = await bridge.send('describe');
      const parts = [JSON.stringify(topic === 'scene' ? rest : { ...rest, treatments, livingEffects }, null, 1)];
      if (topic !== 'picture' && generatedSceneContract) parts.push(`generatedSceneContract\n\n${generatedSceneContract}`);
      if (topic !== 'scene' && effectContract) parts.push(`effectContract\n\n${effectContract}`);
      return text(parts.join('\n\n----\n\n'));
    },
  };

  return {
    /** Answer one JSON-RPC message. Returns null for notifications. */
    async handle(msg) {
      const reply = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
      if (msg.method === 'notifications/cancelled') calls.get(msg.params?.requestId)?.abort();
      if (msg.id === undefined) return null;
      switch (msg.method) {
        case 'initialize':
          drawsUi = Boolean(msg.params?.capabilities?.extensions?.[UI]);
          return reply({ protocolVersion: msg.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {}, resources: {}, extensions: { [UI]: {} } },
            serverInfo: { name: 'vibe-curator', version: '2.1.0' },
            instructions: FIRST_CONVERSATION });
        case 'ping': return reply({});
        case 'tools/list': return reply({ tools: drawsUi ? [...TOOLS, ADJUST] : TOOLS });
        case 'resources/list': return reply({ resources: [{ uri: UI_URI, name: 'The scene, in the chat', mimeType: UI_MIME }] });
        case 'resources/templates/list': return reply({ resourceTemplates: [] });
        case 'resources/read': {
          const page = msg.params?.uri === UI_URI ? uiPage() : null;
          if (!page) return { jsonrpc: '2.0', id: msg.id, error: { code: -32002, message: `No such resource: ${msg.params?.uri}` } };
          return reply({ contents: [{ uri: UI_URI, mimeType: UI_MIME, text: page, _meta: { ui: { prefersBorder: false } } }] });
        }
        case 'tools/call': {
          const tool = tools[msg.params?.name];
          if (!tool) return reply(failure(`Unknown tool: ${msg.params?.name}`));
          const schema = (msg.params.name === ADJUST.name ? ADJUST : TOOLS.find((t) => t.name === msg.params.name)).inputSchema;
          const known = Object.keys(schema.properties);
          const given = msg.params.arguments ?? {};
          const strange = Object.keys(given).filter((k) => !known.includes(k));
          // When something required is missing the tool itself explains better what to send.
          if (strange.length && (schema.required ?? []).every((k) => k in given)) return reply(failure(`${msg.params.name} has no field called ${strange.join(', ')}, so nothing was done. It takes: ${known.join(', ') || 'nothing'}.`));
          const stop = new AbortController();
          calls.set(msg.id, stop);
          try {
            const result = await tool(msg.params.arguments ?? {}, stop.signal);
            if (stop.signal.aborted && result._meta?.asked) bridge.putBack(result._meta.asked);
            return reply(result);
          }
          catch (err) { return reply(failure(err instanceof Error ? err.message : String(err))); }
          finally { calls.delete(msg.id); }
        }
        default: return { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: `Method not found: ${msg.method}` } };
      }
    },
  };
}
