import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createMcp, kindOfPath } from '../src/mcp.mjs';

function fake(reply = {}) {
  const sent = [];
  return { sent, bridge: { url: 'http://127.0.0.1:1/#agent=t', offerFile: (p) => `/agent/file/id-of-${p.split('/').pop()}`,
    send: async (type, payload) => { sent.push({ type, ...payload }); const r = reply[type]; if (r instanceof Error) throw r; return r ?? { ok: true, scene: { version: 1 } }; } } };
}
const call = (mcp, name, args = {}) => mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });

test('answers the MCP handshake and lists its tools', async () => {
  const mcp = createMcp(fake().bridge);
  const init = await mcp.handle({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(init.result.protocolVersion, '2025-03-26');
  assert.equal(init.result.serverInfo.name, 'vibe-curator');
  assert.equal(await mcp.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  const list = await mcp.handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(list.result.tools.map((t) => t.name), ['open_studio', 'create_scene', 'create_generated_scene', 'edit_generated_scene', 'get_scene', 'update_scene', 'add_effect', 'set_music', 'screenshot', 'export_scene', 'save_project', 'list_projects', 'open_project', 'generate_image', 'generate_music', 'direct_scene', 'use_as_new_tab', 'show_scene', 'wait_for_person', 'get_guide']);
  for (const t of list.result.tools) assert.equal(t.inputSchema.type, 'object');
  const unknown = await mcp.handle({ jsonrpc: '2.0', id: 3, method: 'nope' });
  assert.equal(unknown.error.code, -32601);
});

test('knows pictures, clips and scene files by their endings', () => {
  assert.equal(kindOfPath('/a/B.JPG'), 'image');
  assert.equal(kindOfPath('clip.mov'), 'video');
  assert.equal(kindOfPath('koi.vibe.json'), 'scene');
  assert.equal(kindOfPath('notes.pdf'), null);
});

test('create_scene offers the file to the page and reports the scene', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-m-'));
  const file = join(dir, 'koi.png');
  writeFileSync(file, 'x');
  const f = fake();
  const res = await call(createMcp(f.bridge), 'create_scene', { path: file, look: 'dusk' });
  assert.equal(res.result.isError, undefined);
  assert.deepEqual(f.sent[0], { type: 'load', fileUrl: '/agent/file/id-of-koi.png', kind: 'image', name: 'koi.png', look: 'dusk', ref: file });
  assert.match(res.result.content[0].text, /"version": 1/);
});

test('create_scene explains a missing or unsupported file instead of failing silently', async () => {
  const mcp = createMcp(fake().bridge);
  const missing = await call(mcp, 'create_scene', { path: '/nope/none.png' });
  assert.equal(missing.result.isError, true);
  assert.match(missing.result.content[0].text, /No file at/);
  const bad = await call(mcp, 'create_scene', { path: '/nope/none.pdf' });
  assert.match(bad.result.content[0].text, /image, a video or a \.vibe\.json/);
});

test('a refused scene change comes back as an error that lists every problem', async () => {
  const f = fake({ patch: { ok: false, errors: ['dither.grid must be a whole number from 16 to 1024 (got 9)', 'tone.contrast must be a number from -1 to 1 (got 4)'] } });
  const res = await call(createMcp(f.bridge), 'update_scene', { patch: { dither: { grid: 9 } } });
  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /dither\.grid.*\n.*tone\.contrast/);
});

test('screenshot returns a picture the agent can look at', async () => {
  const f = fake({ screenshot: { mime: 'image/png', base64: 'QUJD' } });
  const res = await call(createMcp(f.bridge), 'screenshot');
  assert.deepEqual(res.result.content[0], { type: 'image', data: 'QUJD', mimeType: 'image/png' });
});

test('export_scene writes the file and names it by what the browser produced', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-e-'));
  const f = fake({ export: { mime: 'video/webm', base64: Buffer.from('VID').toString('base64') } });
  const res = await call(createMcp(f.bridge), 'export_scene', { format: 'video', path: join(dir, 'out'), seconds: 2 });
  assert.equal(readFileSync(join(dir, 'out.webm'), 'utf8'), 'VID');
  assert.match(res.result.content[0].text, /out\.webm/);
  assert.deepEqual(f.sent[0], { type: 'export', format: 'video', options: { seconds: 2 } });
  const bad = await call(createMcp(f.bridge), 'export_scene', { format: 'bmp' });
  assert.equal(bad.result.isError, true);
});

test('a page failure reaches the agent as a readable error', async () => {
  const f = fake({ get_scene: new Error('The preview tab did not connect.') });
  const res = await call(createMcp(f.bridge), 'get_scene');
  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /did not connect/);
});

test('create_scene can start from a built-in animated scene with no file', async () => {
  const f = fake();
  const res = await call(createMcp(f.bridge), 'create_scene', { builtin: 'living-koi', look: 'dusk' });
  assert.equal(res.result.isError, undefined);
  assert.deepEqual(f.sent[0], { type: 'open_builtin', ref: 'living-koi', look: 'dusk' });
  const neither = await call(createMcp(fake().bridge), 'create_scene', {});
  assert.equal(neither.result.isError, true);
  assert.match(neither.result.content[0].text, /path.*or.*builtin/);
});

test('set_music hands an audio file to the page, refuses other files, and can remove the music', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-a-'));
  const song = join(dir, 'rain.mp3');
  writeFileSync(song, 'x');
  const f = fake({ set_music: { music: 'rain.mp3' } });
  const mcp = createMcp(f.bridge);
  const res = await call(mcp, 'set_music', { path: song });
  assert.deepEqual(f.sent[0], { type: 'set_music', fileUrl: '/agent/file/id-of-rain.mp3', name: 'rain.mp3' });
  assert.match(res.result.content[0].text, /rain\.mp3/);
  const bad = await call(mcp, 'set_music', { path: join(dir, 'notes.txt') });
  assert.equal(bad.result.isError, true);
  await call(mcp, 'set_music', {});
  assert.deepEqual(f.sent[1], { type: 'set_music' });
});

test('projects can be saved, listed and reopened in the person\'s own library', async () => {
  const f = fake({ save_project: { id: 'p1', name: 'Koi' }, list_projects: [{ id: 'p1', name: 'Koi', tags: ['koi'] }] });
  const mcp = createMcp(f.bridge);
  assert.match((await call(mcp, 'save_project', { name: 'Koi' })).result.content[0].text, /Koi.*p1/);
  assert.match((await call(mcp, 'list_projects')).result.content[0].text, /"id": "p1"/);
  await call(mcp, 'open_project', { id: 'p1' });
  assert.deepEqual(f.sent.map((s) => s.type), ['save_project', 'list_projects', 'open_project', 'frames']);
  assert.deepEqual(f.sent[0], { type: 'save_project', name: 'Koi', copy: false });
});

test('generation tools pass the request to the page, which uses the person\'s own keys', async () => {
  const { bridge, sent } = fake({ generate_image: { ok: true, scene: { version: 1 } }, generate_music: { music: 'rain.mp3', provider: 'gemini' }, direct_scene: { rationale: 'A candle.', living: 2, ambience: 'fire' } });
  const mcp = createMcp(bridge);
  const call = (name, args) => mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }).then((r) => r.result);
  const image = await call('generate_image', { prompt: 'a koi pond', style: 'Pixel art' });
  assert.match(image.content[0].text, /Picture made/);
  assert.deepEqual(sent.at(-1), { type: 'generate_image', prompt: 'a koi pond', style: 'Pixel art' });
  assert.match((await call('generate_music', { prompt: 'slow piano' })).content[0].text, /rain\.mp3/);
  assert.match((await call('direct_scene', {})).content[0].text, /2 living effects[\s\S]*fire/);
  assert.equal((await call('generate_image', {})).isError, true);
});

test('a missing key reaches the agent as advice, not a crash', async () => {
  const { bridge } = fake();
  bridge.send = async () => { throw new Error('Add an OpenAI or Gemini key under Keys first. Pictures need one of those.'); };
  const r = await createMcp(bridge).handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'generate_image', arguments: { prompt: 'x' } } });
  assert.equal(r.result.isError, true);
  assert.match(r.result.content[0].text, /under Keys/);
});

test('create_generated_scene sends the code to the page and passes back a compile failure', async () => {
  const { bridge, sent } = fake();
  const mcp = createMcp(bridge);
  const ok = (await call(mcp, 'create_generated_scene', { name: 'Koi pond', glsl: 'vec4 scene(vec2 uv){ return vec4(1.0); }', params: [{ label: 'Fish', min: 1, max: 9, value: 5 }], look: 'dusk' })).result;
  assert.match(ok.content[0].text, /Generated scene/);
  assert.deepEqual(sent[0], { type: 'create_generated', generated: { name: 'Koi pond', glsl: 'vec4 scene(vec2 uv){ return vec4(1.0); }', params: [{ label: 'Fish', min: 1, max: 9, value: 5 }] }, look: 'dusk' });
  const broken = fake({ create_generated: { ok: false, errors: ['The scene did not compile:\nERROR: 0:1: nope'] } });
  const bad = (await call(createMcp(broken.bridge), 'create_generated_scene', { name: 'x', glsl: 'nope' })).result;
  assert.equal(bad.isError, true);
  assert.match(bad.content[0].text, /ERROR: 0:1: nope/);
  assert.equal((await call(mcp, 'create_generated_scene', { name: 'x' })).result.isError, true);
});

test('use_as_new_tab hands the scene to the extension, and tells the agent how to guide the person when it is not there', async () => {
  const ok = fake({ new_tab: { ok: true } });
  const done = await call(createMcp(ok.bridge), 'use_as_new_tab', { extension_id: 'abcdefghijklmnopabcdefghijklmnop' });
  assert.match(done.result.content[0].text, /new tab/i);
  assert.deepEqual(ok.sent[0], { type: 'new_tab', extensionId: 'abcdefghijklmnopabcdefghijklmnop' });
  const missing = await call(createMcp(fake({ new_tab: { ok: false, reason: 'unreachable', message: 'did not answer' } }).bridge), 'use_as_new_tab');
  assert.equal(missing.result.isError, true);
  const help = missing.result.content[0].text;
  for (const needed of [/Chrome/, /chrome:\/\/extensions/, /Load unpacked/, /plugin\/extension/, /chromewebstore\.google\.com/, /0\.2\.0/, /export_scene/, /Use a scene file/]) assert.match(help, needed);
  const refused = await call(createMcp(fake({ new_tab: { ok: false, reason: 'refused', message: 'The scene in this file has problems: x' } }).bridge), 'use_as_new_tab');
  assert.match(refused.result.content[0].text, /problems: x/);
  const bad = await call(createMcp(fake().bridge), 'use_as_new_tab', { extension_id: 'nope' });
  assert.equal(bad.result.isError, true);
});

test('the guide for a first conversation ships with the tools', async () => {
  const mcp = createMcp(fake().bridge);
  const init = await mcp.handle({ jsonrpc: '2.0', id: 0, method: 'initialize', params: {} });
  for (const needed of [/ask/i, /create_generated_scene/, /screenshot/, /use_as_new_tab/]) assert.match(init.result.instructions, needed);
});

test('update_scene says how to send the change when the patch is missing', async () => {
  const f = fake();
  const r = await call(createMcp(f.bridge), 'update_scene', { audio: { ambience: { kind: 'water' } } });
  assert.equal(r.result.isError, true);
  assert.match(r.result.content[0].text, /"patch"/);
  assert.equal(f.sent.length, 0);
});

test('edit_generated_scene sends small edits to the page instead of the whole code', async () => {
  const f = fake();
  const r = await call(createMcp(f.bridge), 'edit_generated_scene', { edits: [{ find: 'GLOW = 0.03', replace: 'GLOW = 0.015' }] });
  assert.match(r.result.content[0].text, /screenshot/i);
  assert.deepEqual(f.sent[0], { type: 'edit_generated', edits: [{ find: 'GLOW = 0.03', replace: 'GLOW = 0.015' }] });
  const none = await call(createMcp(fake().bridge), 'edit_generated_scene', {});
  assert.equal(none.result.isError, true);
  const refused = await call(createMcp(fake({ edit_generated: { ok: false, errors: ['Edit 1: not found in the code.'] } }).bridge), 'edit_generated_scene', { edits: [{ find: 'x', replace: 'y' }] });
  assert.match(refused.result.content[0].text, /Edit 1: not found/);
});

test('export_scene can make a clip for sharing, with the sentence the scene was drawn from', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-clip-'));
  const f = fake({ export: { mime: 'video/mp4', base64: Buffer.from('mp4!').toString('base64') } });
  const r = await call(createMcp(f.bridge, { cwd: dir }), 'export_scene', { format: 'clip', path: 'pond', caption: 'Fireflies over a pond' });
  assert.match(r.result.content[0].text, /pond\.mp4/);
  assert.deepEqual(f.sent[0], { type: 'export', format: 'clip', options: { caption: 'Fireflies over a pond' } });
  assert.equal(readFileSync(join(dir, 'pond.mp4'), 'utf8'), 'mp4!');
});

test('an iPhone photo is converted on this machine first, or explained when it cannot be', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-heic-'));
  writeFileSync(join(dir, 'IMG_1.HEIC'), 'heic');
  assert.equal(kindOfPath('/a/IMG_1.HEIC'), 'image');
  const f = fake();
  const ok = await call(createMcp(f.bridge, { cwd: dir, toJpeg: async (p) => { assert.match(p, /IMG_1\.HEIC$/); return '/tmp/made/IMG_1.jpg'; } }), 'create_scene', { path: 'IMG_1.HEIC' });
  assert.equal(ok.result.isError, undefined);
  assert.equal(f.sent[0].fileUrl, '/agent/file/id-of-IMG_1.jpg');
  assert.equal(f.sent[0].name, 'IMG_1.HEIC');
  const no = await call(createMcp(fake().bridge, { cwd: dir, toJpeg: async () => null }), 'create_scene', { path: 'IMG_1.HEIC' });
  assert.equal(no.result.isError, true);
  assert.match(no.result.content[0].text, /JPEG/);
});

test('a reply leaves out the code of effects that are switched off', async () => {
  const f = fake();
  f.bridge.send = async () => ({ ok: true, scene: { effects: [{ name: 'on', glsl: 'KEEP', enabled: true }, { name: 'off', glsl: 'DROP', enabled: false, params: [] }] } });
  const t = (await call(createMcp(f.bridge), 'get_scene', {})).result.content[0].text;
  assert.match(t, /KEEP/); assert.doesNotMatch(t, /DROP/); assert.match(t, /"off"/);
});

test('a change comes back with frames of the scene, so nobody has to ask for a screenshot', async () => {
  const f = fake({ frames: { mime: 'image/jpeg', base64: 'QUJD', notes: 'Nothing visibly moves.' } });
  const mcp = createMcp(f.bridge);
  for (const [tool, args] of [['create_generated_scene', { name: 'x', glsl: 'vec4 scene(vec2 uv){return vec4(1.);}' }], ['edit_generated_scene', { edits: [{ find: 'a', replace: 'b' }] }], ['update_scene', { patch: {} }], ['add_effect', { name: 'e', glsl: 'x' }], ['create_scene', { builtin: 'living-koi' }]]) {
    const c = (await call(mcp, tool, args)).result.content;
    assert.equal(c[1]?.type, 'image', tool); assert.equal(c[1].data, 'QUJD');
    assert.match(c[0].text, /Nothing visibly moves/);
  }
  const refused = createMcp(fake({ patch: { ok: false, errors: ['no'] } }).bridge);
  assert.equal((await call(refused, 'update_scene', { patch: {} })).result.content.length, 1);
  const blind = await call(createMcp(fake({ frames: new Error('lost') }).bridge), 'update_scene', { patch: {} });
  assert.equal(blind.result.isError, undefined, 'a picture that cannot be taken does not undo the change');
});

test('screenshot can give several moments at once', async () => {
  const f = fake({ frames: { mime: 'image/jpeg', base64: 'QUJD', notes: '' } });
  const r = await call(createMcp(f.bridge), 'screenshot', { frames: true });
  assert.equal(f.sent[0].type, 'frames'); assert.equal(r.result.content[0].data, 'QUJD');
});

test('a scene you just wrote is not read back to you, but get_scene has it', async () => {
  const scene = { version: 1, source: { kind: 'generated' }, generator: { glsl: 'LONG CODE', params: [] } };
  const mcp = createMcp(fake({ create_generated: { ok: true, scene }, get_scene: { ok: true, scene } }).bridge);
  assert.doesNotMatch((await call(mcp, 'create_generated_scene', { name: 'x', glsl: 'y' })).result.content[0].text, /LONG CODE/);
  assert.match((await call(mcp, 'get_scene')).result.content[0].text, /LONG CODE/);
});

test('the extension ships ready to load, with the id the studio looks for', () => {
  const m = JSON.parse(readFileSync(new URL('../extension/manifest.json', import.meta.url), 'utf8'));
  assert.equal(m.version, '0.2.0'); assert.ok(m.key);
});

test('the first draft can bring its palette, and a bad palette does not lose the scene', async () => {
  const f = fake();
  await call(createMcp(f.bridge), 'create_generated_scene', { name: 'x', glsl: 'y', palette: ['#000000', '#ffffff'] });
  assert.deepEqual(f.sent[1], { type: 'patch', patch: { palette: { kind: 'custom', colors: ['#000000', '#ffffff'] } } });
  const bad = await call(createMcp(fake({ patch: { ok: false, errors: ['palette.colors is wrong'] } }).bridge), 'create_generated_scene', { name: 'x', glsl: 'y', palette: ['red'] });
  assert.equal(bad.result.isError, undefined); assert.match(bad.result.content[0].text, /palette\.colors is wrong/);
});

test('the guide gives only what the job needs, and reads as text', async () => {
  const mcp = createMcp(fake({ describe: { looks: [], effectContract: 'EFFECT\nRULES', generatedSceneContract: 'SCENE\nRULES' } }).bridge);
  const guide = async (a) => (await call(mcp, 'get_guide', a)).result.content[0].text;
  assert.match(await guide({ topic: 'scene' }), /SCENE\nRULES/); assert.doesNotMatch(await guide({ topic: 'scene' }), /EFFECT/);
  assert.match(await guide({ topic: 'picture' }), /EFFECT\nRULES/); assert.doesNotMatch(await guide({ topic: 'picture' }), /SCENE/);
  assert.match(await guide({}), /SCENE\nRULES[\s\S]*EFFECT\nRULES/);
});

test('an edit can bring new colours in the same call', async () => {
  const f = fake();
  await call(createMcp(f.bridge), 'edit_generated_scene', { edits: [{ find: 'a', replace: 'b' }], palette: ['#000000', '#ffaa00'] });
  assert.deepEqual(f.sent.map((s) => s.type), ['edit_generated', 'patch', 'frames']);
  assert.deepEqual(f.sent[1].patch, { palette: { kind: 'custom', colors: ['#000000', '#ffaa00'] } });
});

test('a reply to a change names the effects that are off instead of listing them in full', async () => {
  const scene = { version: 1, effects: [{ name: 'on', enabled: true, params: [] }, { name: 'neon edges', enabled: false, params: [{ label: 'Reach' }] }] };
  const t = (await call(createMcp(fake({ patch: { ok: true, scene } }).bridge), 'update_scene', { patch: {} })).result.content[0].text;
  assert.match(t, /neon edges/); assert.doesNotMatch(t, /Reach/);
});

test('opening a saved scene sends a picture too', async () => {
  const f = fake({ frames: { mime: 'image/jpeg', base64: 'QUJD', notes: '' } });
  assert.equal((await call(createMcp(f.bridge), 'open_project', { id: 'a' })).result.content[1].type, 'image');
});

test('open_studio gives the address for the agent\'s own browser', async () => {
  const f = fake(); f.bridge.studioForAgent = () => 'http://127.0.0.1:1/#agent=t';
  assert.match((await call(createMcp(f.bridge), 'open_studio', { in_agent: true })).result.content[0].text, /http:\/\/127\.0\.0\.1:1\/#agent=t/);
});

test('wait_for_person returns what was typed, and says when nothing was', async () => {
  const f = fake(); const said = ['make it foggier', null]; f.bridge.nextAsk = async () => said.shift();
  const mcp = createMcp(f.bridge);
  assert.match((await call(mcp, 'wait_for_person')).result.content[0].text, /make it foggier/);
  assert.match((await call(mcp, 'wait_for_person')).result.content[0].text, /nothing/i);
});

test('the new tab is retried from Chrome when the studio was open somewhere else', async () => {
  const answers = [{ ok: false, reason: 'unreachable' }, { ok: true }]; let moved = 0;
  const bridge = { url: 'u', send: async (t) => (t === 'new_tab' ? answers.shift() : {}), moveToChrome: async () => { moved++; return true; } };
  assert.match((await call(createMcp(bridge), 'use_as_new_tab')).result.content[0].text, /^Done/);
  assert.equal(moved, 1);
});

test('show_scene draws the scene inside a chat that can, and is plain text elsewhere', async () => {
  const bundle = { version: 1, scene: { source: { kind: 'generated', ref: 'pond' }, generator: { glsl: 'CODE', params: [] } }, source: { kind: 'generated' } };
  const f = fake({ bundle, get_scene: { ok: true, scene: bundle.scene } });
  const mcp = createMcp(f.bridge);
  const ask = (method, params) => mcp.handle({ jsonrpc: '2.0', id: 9, method, params });
  const init = await ask('initialize', { protocolVersion: '2025-06-18', capabilities: { extensions: { 'io.modelcontextprotocol/ui': { mimeTypes: ['text/html;profile=mcp-app'] } } } });
  assert.ok(init.result.capabilities.resources); assert.ok(init.result.capabilities.extensions['io.modelcontextprotocol/ui']);
  const tools = (await ask('tools/list')).result.tools;
  const uri = tools.find((t) => t.name === 'show_scene')._meta.ui.resourceUri;
  assert.deepEqual(tools.find((t) => t.name === 'adjust_shown')._meta.ui.visibility, ['app']);
  const page = (await ask('resources/read', { uri })).result.contents[0];
  assert.equal(page.mimeType, 'text/html;profile=mcp-app'); assert.match(page.text, /<!doctype html>/i); assert.doesNotMatch(page.text, /https?:\/\/(?!127|www\.w3|github|chromewebstore)[a-z]/);
  const shown = (await call(mcp, 'show_scene')).result;
  assert.deepEqual(shown._meta['vibe-curator/bundle'], bundle); assert.doesNotMatch(shown.content[0].text, /CODE/);
  assert.equal((await call(mcp, 'adjust_shown', { of: 'pond', patch: { tone: {} } })).result.isError, undefined);
  assert.equal((await call(mcp, 'adjust_shown', { of: 'other', patch: {} })).result.isError, true);
  assert.equal((await ask('resources/read', { uri: 'ui://nope' })).error.code, -32002);
  const plain = createMcp(fake().bridge);
  assert.equal((await plain.handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' })).result.tools.some((t) => t.name === 'adjust_shown'), false);
});

test('an agent is told to use its own picture tool, never to ask for a key', async () => {
  const mcp = createMcp(fake().bridge);
  const said = (await mcp.handle({ jsonrpc: '2.0', id: 0, method: 'initialize', params: {} })).result.instructions;
  assert.match(said, /your own image/i); assert.match(said, /do not ask for (one|a key)/i);
});

test('an edit can move sliders too, and a field nobody knows is refused, not ignored', async () => {
  const f = fake();
  await call(createMcp(f.bridge), 'edit_generated_scene', { sliders: { Snowfall: 0.75 } });
  assert.deepEqual(f.sent[0], { type: 'edit_generated', edits: [], sliders: { Snowfall: 0.75 } });
  const g = fake();
  const r = await call(createMcp(g.bridge), 'edit_generated_scene', { edits: [{ find: 'a', replace: 'b' }], bogus: 1 });
  assert.equal(r.result.isError, true); assert.match(r.result.content[0].text, /bogus/); assert.match(r.result.content[0].text, /sliders/);
  assert.equal(g.sent.length, 0);
});

test('the person sees in the studio when their request is done', async () => {
  const f = fake(); const said = ['more snow', null, null]; f.bridge.nextAsk = async () => said.shift();
  const mcp = createMcp(f.bridge);
  await call(mcp, 'wait_for_person');
  assert.equal(f.sent.length, 0);
  await call(mcp, 'wait_for_person', { said: 'Heavier snow now.' });
  assert.deepEqual(f.sent[0], { type: 'say', text: 'Heavier snow now.' });
  await call(mcp, 'wait_for_person');
  assert.equal(f.sent.length, 1);
});

test('get_scene leaves out the code of effects that are off, and keeps the scene\'s own', async () => {
  const f = fake({ get_scene: { ok: true, scene: { generator: { glsl: 'MINE', params: [] }, effects: [{ name: 'off one', enabled: false, glsl: 'LONG' }] } } });
  const t = (await call(createMcp(f.bridge), 'get_scene')).result.content[0].text;
  assert.match(t, /MINE/); assert.match(t, /off one/); assert.doesNotMatch(t, /LONG/);
});
