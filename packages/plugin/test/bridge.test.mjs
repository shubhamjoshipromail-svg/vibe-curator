import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createBridge, keysFromEnv } from '../src/bridge.mjs';

function webDir() {
  const dir = mkdtempSync(join(tmpdir(), 'vibe-web-'));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><title>t</title>');
  return dir;
}
async function start(extra = {}) {
  const opened = [];
  const bridge = await createBridge({ webDir: webDir(), port: 0, open: (u) => opened.push(u), connectWaitMs: 300, ...extra });
  return { bridge, opened, base: `http://127.0.0.1:${bridge.port}` };
}
const hdr = (bridge) => ({ 'X-Vibe-Token': bridge.token, 'Content-Type': 'application/json' });

test('serves the page and refuses paths outside it', async () => {
  const { bridge, base } = await start();
  assert.match(await (await fetch(base + '/')).text(), /doctype/);
  assert.equal((await fetch(base + '/%2e%2e/%2e%2e/etc/passwd')).status, 404);
  await bridge.close();
});

test('refuses agent calls without the token, and requests for another host name', async () => {
  const { bridge, base } = await start();
  assert.equal((await fetch(base + '/agent/next', { method: 'POST' })).status, 403);
  assert.equal((await fetch(base + '/agent/next', { method: 'POST', headers: { 'X-Vibe-Token': 'nope' } })).status, 403);
  const status = await new Promise((done) => request({ host: '127.0.0.1', port: bridge.port, path: '/', headers: { Host: 'evil.example' } }, (r) => { r.resume(); done(r.statusCode); }).end());
  assert.equal(status, 403);
  await bridge.close();
});

test('hands a command to the page and returns the page\'s answer', async () => {
  const { bridge, base } = await start();
  const page = (async () => {
    const cmd = await (await fetch(base + '/agent/next', { method: 'POST', headers: hdr(bridge) })).json();
    await fetch(base + '/agent/result', { method: 'POST', headers: hdr(bridge), body: JSON.stringify({ id: cmd.id, ok: true, data: { echo: cmd.type } }) });
  })();
  assert.deepEqual(await bridge.send('get_scene'), { echo: 'get_scene' });
  await page;
  await bridge.close();
});

test('passes on the page\'s error message', async () => {
  const { bridge, base } = await start();
  const page = (async () => {
    const cmd = await (await fetch(base + '/agent/next', { method: 'POST', headers: hdr(bridge) })).json();
    await fetch(base + '/agent/result', { method: 'POST', headers: hdr(bridge), body: JSON.stringify({ id: cmd.id, ok: false, error: 'no picture' }) });
  })();
  await assert.rejects(bridge.send('screenshot'), /no picture/);
  await page;
  await bridge.close();
});

test('opens the browser when no page is connected, and says how to connect if none comes', async () => {
  const { bridge, opened } = await start();
  await assert.rejects(bridge.send('get_scene'), /did not connect/);
  assert.equal(opened.length, 1);
  assert.match(opened[0], /#agent=/);
  await bridge.close();
});

test('serves a local file once, by an id only the server knows', async () => {
  const { bridge, base } = await start();
  const file = join(mkdtempSync(join(tmpdir(), 'vibe-f-')), 'a.png');
  writeFileSync(file, 'PNGDATA');
  const url = bridge.offerFile(file);
  assert.equal((await fetch(base + url)).status, 403);
  assert.equal(await (await fetch(base + url, { headers: hdr(bridge) })).text(), 'PNGDATA');
  assert.equal((await fetch(base + url, { headers: hdr(bridge) })).status, 404);
  await bridge.close();
});

test('hands over a music file as audio, so the page and scene files can play it', async () => {
  const { bridge, base } = await start();
  const dir = mkdtempSync(join(tmpdir(), 'vibe-a-'));
  try {
    for (const [name, type] of [['a.mp3', 'audio/mpeg'], ['a.wav', 'audio/wav'], ['a.m4a', 'audio/mp4'], ['a.ogg', 'audio/ogg']]) {
      const file = join(dir, name);
      writeFileSync(file, 'x');
      const res = await fetch(base + bridge.offerFile(file), { headers: hdr(bridge) });
      await res.text();
      assert.equal(res.headers.get('content-type'), type);
    }
  } finally { await bridge.close(); }
});

test('hands shared keys to the page only with the token, and shares none unless told to', async () => {
  const { bridge, base } = await start({ keys: { openai: 'k-open' } });
  try {
    assert.equal((await fetch(base + '/agent/keys')).status, 403);
    assert.deepEqual(await (await fetch(base + '/agent/keys', { headers: hdr(bridge) })).json(), { openai: 'k-open' });
  } finally { await bridge.close(); }
  const plain = await start();
  try { assert.deepEqual(await (await fetch(plain.base + '/agent/keys', { headers: hdr(plain.bridge) })).json(), {}); }
  finally { await plain.bridge.close(); }
});

test('reads keys from the environment only when sharing is switched on', () => {
  const env = { ANTHROPIC_API_KEY: 'a', OPENAI_API_KEY: 'o', GOOGLE_API_KEY: 'g', ELEVENLABS_API_KEY: 'e', OTHER: 'x' };
  assert.deepEqual(keysFromEnv(env), {});
  assert.deepEqual(keysFromEnv({ ...env, VIBE_SHARE_KEYS: '1' }), { anthropic: 'a', openai: 'o', gemini: 'g', elevenlabs: 'e' });
  assert.deepEqual(keysFromEnv({ VIBE_SHARE_KEYS: '1', GEMINI_API_KEY: 'gg', GOOGLE_API_KEY: 'g' }), { gemini: 'gg' });
});

test('the newest preview tab takes over, and the one before it is told to stop', async () => {
  const { bridge, base } = await start();
  const poll = (tab) => fetch(base + '/agent/next', { method: 'POST', headers: { ...hdr(bridge), 'X-Vibe-Tab': tab } });
  const old = poll('one');
  await new Promise((r) => setTimeout(r, 50));
  const fresh = poll('two');
  assert.equal((await old).status, 409);
  assert.equal((await poll('one')).status, 409, 'it cannot come back');
  const answer = bridge.send('get_scene');
  const cmd = await (await fresh).json();
  assert.equal(cmd.type, 'get_scene');
  await fetch(base + '/agent/result', { method: 'POST', headers: hdr(bridge), body: JSON.stringify({ id: cmd.id, ok: true, data: 1 }) });
  assert.equal(await answer, 1);
  await bridge.close();
});

test('a new tab is given the scene the last one had, and the last one can no longer change it', async () => {
  const { bridge, base } = await start();
  const as = (tab, path, body) => fetch(base + path, { method: 'POST', headers: { ...hdr(bridge), 'X-Vibe-Tab': tab }, body });
  const kept = () => fetch(base + '/agent/kept', { headers: hdr(bridge) });
  assert.equal((await kept()).status, 204);
  const one = as('one', '/agent/next');
  await as('one', '/agent/keep', '{"scene":1}');
  assert.deepEqual(await (await kept()).json(), { scene: 1 });
  const two = as('two', '/agent/next');
  await one;
  assert.equal((await as('one', '/agent/keep', '{"scene":2}')).status, 409);
  assert.deepEqual(await (await kept()).json(), { scene: 1 });
  assert.equal((await fetch(base + '/agent/kept')).status, 403);
  await bridge.close(); await two.catch(() => {});
});

test('what the person types in the studio reaches the waiting agent, or is kept until it looks', async () => {
  const { bridge, base } = await start();
  const ask = async (text) => (await fetch(base + '/agent/ask', { method: 'POST', headers: hdr(bridge), body: JSON.stringify({ text }) })).json();
  const waiting = bridge.nextAsk(2000);
  assert.deepEqual(await ask('foggier'), { listening: true });
  assert.equal(await waiting, 'foggier');
  assert.deepEqual(await ask('warmer'), { listening: false });
  assert.equal(await bridge.nextAsk(10), 'warmer');
  assert.equal(await bridge.nextAsk(10), null);
  bridge.putBack('again');
  assert.equal(await bridge.nextAsk(10), 'again');
  await bridge.close();
});

test('a studio meant for the agent\'s own browser does not open another, until the scene has to be in Chrome', async () => {
  const { bridge, base, opened } = await start();
  assert.equal(bridge.studioForAgent(), bridge.url);
  await assert.rejects(bridge.send('get_scene'), /did not connect/);
  assert.equal(opened.length, 0);
  const poll = (tab, from) => fetch(base + '/agent/next', { method: 'POST', headers: { ...hdr(bridge), 'X-Vibe-Tab': tab, ...(from ? { 'X-Vibe-From': from } : {}) } }).catch(() => {});
  void poll('pane');
  await new Promise((r) => setTimeout(r, 50));
  const moved = bridge.moveToChrome();
  assert.match(opened[0], /#agent=.*&from=server/);
  void poll('chrome', 'server');
  assert.equal(await moved, true);
  assert.equal(await bridge.moveToChrome(), false, 'it is already there');
  await bridge.close();
});
