/**
 * The tools an agent sees, spoken over the Model Context Protocol.
 * Each tool is a thin wrapper: the work happens in the preview tab.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';

const IMAGE = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.bmp', '.svg'];
const VIDEO = ['.mp4', '.webm', '.mov', '.m4v'];
const EXT_OF = { 'image/png': '.png', 'image/gif': '.gif', 'video/webm': '.webm', 'video/mp4': '.mp4', 'text/html': '.html', 'application/json': '.vibe.json' };
const FORMATS = ['png', 'gif', 'video', 'html', 'scene'];

export function kindOfPath(path) {
  const ext = extname(path).toLowerCase();
  if (IMAGE.includes(ext)) return 'image';
  if (VIDEO.includes(ext)) return 'video';
  if (ext === '.json') return 'scene';
  return null;
}

const obj = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });

export const TOOLS = [
  { name: 'create_scene',
    description: 'Start a scene from an image, a video, or a saved .vibe.json scene file on this machine, and show it in the preview tab (opened in the browser if needed). Returns the scene document. Call get_guide first if you have not seen the looks and fields.',
    inputSchema: obj({ path: { type: 'string', description: 'Absolute path to the file.' }, look: { type: 'string', description: 'Optional starting look id from get_guide, e.g. "bayer-1bit" or "dusk8".' } }, ['path']) },
  { name: 'get_scene', description: 'Return the current scene document.', inputSchema: obj({}) },
  { name: 'update_scene',
    description: 'Change the scene with a JSON merge patch: send only the fields to change, e.g. {"dither":{"mode":"atkinson","grid":240},"tone":{"brightness":0.3}}. Arrays replace whole. If anything is out of range nothing changes and every problem is listed.',
    inputSchema: obj({ patch: { type: 'object', description: 'Partial scene document.' } }, ['patch']) },
  { name: 'add_effect',
    description: 'Add a shader effect you wrote to the scene. It is compiled first; on failure you get the compiler log and the scene is unchanged, so fix and resend. Sending an effect with a name already in the scene replaces it. Read the effect contract in get_guide before writing one.',
    inputSchema: obj({
      name: { type: 'string' }, glsl: { type: 'string', description: 'One GLSL function: vec4 effect(vec2 uv, vec4 src)' },
      params: { type: 'array', description: 'Up to 4 sliders, read in the shader as uP0..uP3.', items: obj({ label: { type: 'string' }, min: { type: 'number' }, max: { type: 'number' }, value: { type: 'number' } }, ['label', 'min', 'max', 'value']) },
      intensity: { type: 'number', description: '0 to 1, default 1.' } }, ['name', 'glsl']) },
  { name: 'screenshot', description: 'Return a PNG of the scene as it looks right now. Look at it after every change: it is how you know whether the result is what was asked for.', inputSchema: obj({}) },
  { name: 'export_scene',
    description: 'Save the scene to a file. Formats: png (still), gif (loop), video (loop, WebM or MP4 depending on the browser; takes as long as the clip), html (one self-contained page that plays the scene), scene (.vibe.json, reopenable with create_scene and usable in the playground).',
    inputSchema: obj({ format: { type: 'string', enum: FORMATS }, path: { type: 'string', description: 'Where to save. The right ending is added. Defaults to the current folder.' },
      seconds: { type: 'number', description: 'Loop length for gif and video. Defaults to the scene\'s own loop.' }, fps: { type: 'number' }, scale: { type: 'number', description: 'Whole-number enlargement of the pixel grid.' } }, ['format']) },
  { name: 'get_guide', description: 'Return the looks, dither modes, palettes, built-in effects, the allowed range of every scene field, and the contract for writing effects.', inputSchema: obj({}) },
];

const text = (t) => ({ content: [{ type: 'text', text: t }] });
const failure = (t) => ({ content: [{ type: 'text', text: t }], isError: true });
const sceneReply = (r, note) => (r.ok ? text(`${note}\n${JSON.stringify(r.scene, null, 2)}`) : failure(`Nothing was changed. Fix these and try again:\n${r.errors.join('\n')}`));

export function createMcp(bridge, { cwd = process.cwd() } = {}) {
  const tools = {
    async create_scene({ path, look }) {
      const kind = kindOfPath(String(path));
      if (!kind) return failure('That file type is not supported. Use an image, a video or a .vibe.json scene file.');
      const file = resolve(cwd, String(path));
      if (!existsSync(file)) return failure(`No file at ${file}`);
      if (kind === 'scene') {
        const { readFileSync } = await import('node:fs');
        let bundle;
        try { bundle = JSON.parse(readFileSync(file, 'utf8')); } catch { return failure('That file is not a Vibe Curator scene file.'); }
        return sceneReply(await bridge.send('open_bundle', { bundle }), `Scene opened. Preview: ${bridge.url}`);
      }
      const r = await bridge.send('load', { fileUrl: bridge.offerFile(file), kind, name: basename(file), look, ref: file });
      return sceneReply(r, `Scene created. Preview: ${bridge.url}\nTake a screenshot to see it.`);
    },
    async get_scene() { return sceneReply(await bridge.send('get_scene'), 'Current scene:'); },
    async update_scene({ patch }) { return sceneReply(await bridge.send('patch', { patch }), 'Scene updated.'); },
    async add_effect(effect) { return sceneReply(await bridge.send('add_effect', { effect }), `Effect "${effect.name}" added.`); },
    async screenshot() {
      const shot = await bridge.send('screenshot');
      return { content: [{ type: 'image', data: shot.base64, mimeType: shot.mime }] };
    },
    async export_scene({ format, path, seconds, fps, scale }) {
      if (!FORMATS.includes(format)) return failure(`Unknown format "${format}". Use one of: ${FORMATS.join(', ')}.`);
      const options = Object.fromEntries(Object.entries({ seconds, fps, scale }).filter(([, v]) => typeof v === 'number'));
      const out = await bridge.send('export', { format, options }, 180_000);
      const ext = EXT_OF[out.mime] ?? `.${format}`;
      let target = resolve(cwd, path ? String(path) : `vibe-${Date.now()}`);
      if (!target.toLowerCase().endsWith(ext)) target = target.replace(/\.(png|gif|webm|mp4|html|json|video|scene)$/i, '') + ext;
      mkdirSync(dirname(target), { recursive: true });
      const bytes = Buffer.from(out.base64, 'base64');
      writeFileSync(target, bytes);
      return text(`Saved ${target} (${bytes.length} bytes, ${out.mime}).`);
    },
    async get_guide() { return text(JSON.stringify(await bridge.send('describe'), null, 2)); },
  };

  return {
    /** Answer one JSON-RPC message. Returns null for notifications. */
    async handle(msg) {
      const reply = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
      if (msg.id === undefined) return null;
      switch (msg.method) {
        case 'initialize':
          return reply({ protocolVersion: msg.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} },
            serverInfo: { name: 'vibe-curator', version: '2.0.0' },
            instructions: 'Turns a picture or clip into a living, dithered scene shown in a local browser tab. Typical loop: get_guide, create_scene, screenshot, then update_scene or add_effect and screenshot again until it matches what was asked, then export_scene.' });
        case 'ping': return reply({});
        case 'tools/list': return reply({ tools: TOOLS });
        case 'tools/call': {
          const tool = tools[msg.params?.name];
          if (!tool) return reply(failure(`Unknown tool: ${msg.params?.name}`));
          try { return reply(await tool(msg.params.arguments ?? {})); }
          catch (err) { return reply(failure(err instanceof Error ? err.message : String(err))); }
        }
        default: return { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: `Method not found: ${msg.method}` } };
      }
    },
  };
}
