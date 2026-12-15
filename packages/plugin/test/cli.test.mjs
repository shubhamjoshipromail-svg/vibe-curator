import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createBridge } from '../src/bridge.mjs';
import { readCallArgs, renderResult, readSession, writeSession, clearSession, callTool } from '../src/cli.mjs';

const dir = () => mkdtempSync(join(tmpdir(), 'vibe-cli-'));
function webDir() { const d = dir(); writeFileSync(join(d, 'index.html'), '<!doctype html><title>t</title>'); return d; }

test('reads a tool\'s arguments from the command line, a file, or key=value pairs', () => {
  const d = dir();
  writeFileSync(join(d, 'args.json'), '{"name":"Pond","params":[]}');
  writeFileSync(join(d, 'pond.glsl'), 'vec4 scene(vec2 uv){ return vec4(0.1); }');
  assert.deepEqual(readCallArgs(['--json', '{"patch":{"tone":{"brightness":0.3}}}']), { patch: { tone: { brightness: 0.3 } } });
  assert.deepEqual(readCallArgs(['--file', join(d, 'args.json')]), { name: 'Pond', params: [] });
  assert.deepEqual(readCallArgs(['format=html', 'path=/tmp/a b', 'seconds=4', 'copy=true']), { format: 'html', path: '/tmp/a b', seconds: 4, copy: true });
  assert.deepEqual(readCallArgs([]), {});
  // Shader code is awkward on a command line, so it can come from a file.
  assert.deepEqual(readCallArgs(['name=Pond', `glsl_file=${join(d, 'pond.glsl')}`]), { name: 'Pond', glsl: 'vec4 scene(vec2 uv){ return vec4(0.1); }' });
  assert.throws(() => readCallArgs(['--json', '{nope']), /not valid JSON/);
  assert.throws(() => readCallArgs(['--json', '[1]']), /object/);
  assert.throws(() => readCallArgs(['stray']), /key=value/);
});

test('prints text for the agent and saves a picture where the agent can open it', () => {
  const d = dir();
  const said = renderResult({ content: [{ type: 'text', text: 'Scene updated.' }] }, d);
  assert.deepEqual(said, { text: 'Scene updated.', failed: false });
  const shot = renderResult({ content: [{ type: 'image', data: Buffer.from('png!').toString('base64'), mimeType: 'image/png' }] }, d);
  const path = shot.text.match(/Saved the picture to (.+\.png)/)[1];
  assert.equal(readFileSync(path, 'utf8'), 'png!');
  assert.match(shot.text, /Open that file to look at it/);
  assert.equal(renderResult({ content: [{ type: 'text', text: 'Nothing was changed.' }], isError: true }, d).failed, true);
});

test('remembers the running server in a file only its owner can read', () => {
  const home = dir();
  assert.equal(readSession(home), null);
  writeSession(home, { port: 5190, token: 'abc', pid: process.pid, url: 'http://127.0.0.1:5190/#agent=x' });
  assert.equal(readSession(home).port, 5190);
  if (process.platform !== 'win32') assert.equal(statSync(join(home, 'session.json')).mode & 0o077, 0);
  // A server that is no longer running is forgotten rather than called.
  writeSession(home, { port: 5190, token: 'abc', pid: 2 ** 22 + 12345, url: 'u' });
  assert.equal(readSession(home), null);
  clearSession(home);
  assert.equal(existsSync(join(home, 'session.json')), false);
});

test('a command-line call reaches the same tools, and only with the session\'s token', async () => {
  const bridge = await createBridge({ webDir: webDir(), port: 0, connectWaitMs: 300 });
  const calls = [];
  const token = bridge.allowCli(async (tool, args) => { calls.push([tool, args]); return { content: [{ type: 'text', text: `ran ${tool}` }] }; });
  const base = `http://127.0.0.1:${bridge.port}`;
  const post = (headers) => fetch(base + '/cli/call', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ tool: 'get_scene', arguments: { a: 1 } }) });
  assert.equal((await post({})).status, 403);
  assert.equal((await post({ 'X-Vibe-Cli': 'wrong' })).status, 403);
  // The page's token must not open the command line's door, nor the other way round.
  assert.equal((await post({ 'X-Vibe-Cli': bridge.token })).status, 403);
  assert.equal((await fetch(base + '/agent/next', { method: 'POST', headers: { 'X-Vibe-Token': token } })).status, 403);
  const out = await callTool({ port: bridge.port, token }, 'get_scene', { a: 1 });
  assert.equal(out.content[0].text, 'ran get_scene');
  assert.deepEqual(calls, [['get_scene', { a: 1 }]]);
  await bridge.close();
});

test('the door for the command line stays shut unless a server opens it', async () => {
  const bridge = await createBridge({ webDir: webDir(), port: 0, connectWaitMs: 300 });
  const r = await fetch(`http://127.0.0.1:${bridge.port}/cli/call`, { method: 'POST', headers: { 'X-Vibe-Cli': '' }, body: '{}' });
  assert.equal(r.status, 403);
  await bridge.close();
});
