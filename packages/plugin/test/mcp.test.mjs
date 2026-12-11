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
  assert.deepEqual(list.result.tools.map((t) => t.name), ['create_scene', 'get_scene', 'update_scene', 'add_effect', 'screenshot', 'export_scene', 'get_guide']);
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
  const res = await call(createMcp(f.bridge), 'create_scene', { path: file, look: 'dusk8' });
  assert.equal(res.result.isError, undefined);
  assert.deepEqual(f.sent[0], { type: 'load', fileUrl: '/agent/file/id-of-koi.png', kind: 'image', name: 'koi.png', look: 'dusk8', ref: file });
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
