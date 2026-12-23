/**
 * The local server between an agent and the preview tab.
 *
 * It serves the page, and it relays commands: the page asks for work
 * (/agent/next), does it with the engine, and posts the answer (/agent/result).
 * The browser tab is the renderer, so nothing heavy is installed here.
 *
 * It listens on 127.0.0.1 only, answers only to its own host name (which stops
 * another website reaching it by pointing a domain at this machine), and every
 * agent route needs a random token made at start-up.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.avif': 'image/avif', '.svg': 'image/svg+xml', '.bmp': 'image/bmp', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/mp4', '.txt': 'text/plain',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac',
};
const POLL_MS = 25_000;
const MAX_BODY = 256 * 1024 * 1024;

function readBody(req) {
  return new Promise((done, fail) => {
    const parts = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { fail(new Error('too large')); req.destroy(); } else parts.push(c); });
    req.on('end', () => done(Buffer.concat(parts).toString('utf8')));
    req.on('error', fail);
  });
}

/**
 * Provider keys to hand to the page for this run, taken from the environment.
 * Nothing is shared unless the person sets VIBE_SHARE_KEYS=1: an agent's
 * environment often holds keys that were never meant for this.
 * @param {Record<string, string | undefined>} env
 */
export function keysFromEnv(env) {
  if (env.VIBE_SHARE_KEYS !== '1') return {};
  const found = { anthropic: env.ANTHROPIC_API_KEY, openai: env.OPENAI_API_KEY, gemini: env.GEMINI_API_KEY || env.GOOGLE_API_KEY, elevenlabs: env.ELEVENLABS_API_KEY };
  return Object.fromEntries(Object.entries(found).filter(([, v]) => typeof v === 'string' && v.trim()));
}

/**
 * @param {{ webDir: string, port?: number, open?: (url: string) => void, connectWaitMs?: number, keys?: Record<string, string> }} opts
 */
export async function createBridge({ webDir, port = 0, open = () => {}, connectWaitMs = 30_000, keys = {} }) {
  const token = randomBytes(24).toString('hex');
  const root = resolve(webDir);
  const queue = [];           // commands waiting for the page
  const waiting = [];         // page requests waiting for a command
  const pending = new Map();  // id -> { done, fail, timer }
  const files = new Map();    // id -> absolute path
  let lastSeen = 0;
  let lastOpened = 0;
  let onConnect = [];
  let kept = null;            // the open scene as the page last sent it, for the next tab; memory only
  const asks = [];            // what the person typed in the studio, until the agent looks
  const listeners = [];       // agents waiting for the next thing typed
  let tabFrom = '';           // 'server' when the tab in charge is one this server opened in Chrome
  let hold = false;           // the studio belongs in the agent's own browser: do not open another
  let onTab = [];
  let tab = null;             // the preview tab in charge: the one opened last
  const retired = new Set();  // tabs it took over from
  let cli = null;             // { token, handle } once a server lets the command line in

  const give = (res, cmd) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(cmd)); };
  const plain = (res, status, text = '') => { res.writeHead(status, { 'Content-Type': 'text/plain' }); res.end(text); };

  const server = createServer(async (req, res) => {
    try {
      const { port: p } = server.address();
      const host = req.headers.host;
      if (host !== `127.0.0.1:${p}` && host !== `localhost:${p}`) return plain(res, 403, 'Wrong host.');
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);

      // The command line's own door, shut until a server opens it, with a token of its own.
      if (path === '/cli/call') {
        if (!cli || req.method !== 'POST' || req.headers['x-vibe-cli'] !== cli.token) return plain(res, 403, 'Missing or wrong token.');
        const body = JSON.parse(await readBody(req));
        const result = await cli.handle(String(body.tool ?? ''), body.arguments && typeof body.arguments === 'object' ? body.arguments : {});
        // An agent that gave up waiting must not take the person's words with it.
        if (res.destroyed && result?._meta?.asked) { asks.unshift(result._meta.asked); return; }
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        return res.end(JSON.stringify(result));
      }

      if (path.startsWith('/agent/')) {
        if (req.headers['x-vibe-token'] !== token) return plain(res, 403, 'Missing or wrong token.');
        const from = req.headers['x-vibe-tab'];
        if (path === '/agent/next' && retired.has(from)) return plain(res, 409, 'A newer tab is in charge.');
        lastSeen = Date.now();
        if (path === '/agent/next' && req.method === 'POST') {
          if (from && from !== tab) {
            // Two tabs answering in turn would mix two scenes, so the newest is the only one asked.
            if (tab) retired.add(tab);
            tab = from;
            tabFrom = req.headers['x-vibe-from'] ?? '';
            onTab.splice(0).forEach((fn) => fn());
            for (const w of waiting.splice(0)) { clearTimeout(w.timer); plain(w.res, 409, 'A newer tab is in charge.'); }
          }
          onConnect.splice(0).forEach((fn) => fn());
          if (queue.length) return give(res, queue.shift());
          const entry = { res, timer: setTimeout(() => { waiting.splice(waiting.indexOf(entry), 1); res.writeHead(204); res.end(); }, POLL_MS) };
          waiting.push(entry);
          req.on('close', () => { const i = waiting.indexOf(entry); if (i >= 0 && !res.writableEnded) { clearTimeout(entry.timer); waiting.splice(i, 1); } });
          return;
        }
        if (path === '/agent/result' && req.method === 'POST') {
          const body = JSON.parse(await readBody(req));
          const job = pending.get(body.id);
          if (job) {
            pending.delete(body.id);
            clearTimeout(job.timer);
            if (body.ok) job.done(body.data); else job.fail(new Error(String(body.error ?? 'The page reported a failure.')));
          }
          return plain(res, 204);
        }
        if (path === '/agent/keep' && req.method === 'POST') {
          if (retired.has(from)) return plain(res, 409, 'A newer tab is in charge.');
          kept = await readBody(req);
          return plain(res, 204);
        }
        if (path === '/agent/kept' && req.method === 'GET') {
          if (!kept) return plain(res, 204);
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
          return res.end(kept);
        }
        if (path === '/agent/ask' && req.method === 'POST') {
          const words = String(JSON.parse(await readBody(req)).text ?? '').trim().slice(0, 4000);
          const ear = words ? listeners.shift() : null;
          if (ear) ear(words); else if (words) asks.push(words);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ listening: Boolean(ear) }));
        }
        if (path === '/agent/keys' && req.method === 'GET') {
          res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
          return res.end(JSON.stringify(keys));
        }
        if (path.startsWith('/agent/file/') && req.method === 'GET') {
          const id = path.slice('/agent/file/'.length);
          const file = files.get(id);
          if (!file) return plain(res, 404, 'No such file.');
          files.delete(id);
          res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Content-Length': statSync(file).size });
          return createReadStream(file).pipe(res);
        }
        return plain(res, 404, 'Not found.');
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') return plain(res, 405);
      const file = normalize(join(root, path === '/' ? 'index.html' : path));
      if ((file !== root && !file.startsWith(root + sep)) || !existsSync(file) || !statSync(file).isFile()) return plain(res, 404, 'Not found.');
      res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
      createReadStream(file).pipe(res);
    } catch {
      if (!res.headersSent) plain(res, 500, 'Server error.');
    }
  });

  await new Promise((done, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', done); });
  const actualPort = server.address().port;
  const url = `http://127.0.0.1:${actualPort}/#agent=${token}`;

  const chromeUrl = `${url}&from=server`;

  const connected = () => waiting.length > 0 || Date.now() - lastSeen < POLL_MS + 5000;

  async function ensurePage() {
    if (connected()) return;
    if (!hold && Date.now() - lastOpened > 10_000) { lastOpened = Date.now(); open(chromeUrl); }
    await new Promise((done, fail) => {
      const timer = setTimeout(() => {
        onConnect = onConnect.filter((fn) => fn !== ok);
        fail(new Error(`The preview tab did not connect. Open ${url} in a browser, then try again.`));
      }, connectWaitMs);
      const ok = () => { clearTimeout(timer); done(); };
      onConnect.push(ok);
    });
  }

  return {
    url,
    token,
    port: actualPort,

    /** Let the command line call tools through this server. Returns the token it must send. */
    allowCli(handle) {
      cli = { token: randomBytes(24).toString('hex'), handle };
      return cli.token;
    },

    /** Make a local file fetchable by the page, once. Returns its address on this server. */
    offerFile(path) {
      const id = randomUUID();
      files.set(id, resolve(path));
      return `/agent/file/${id}`;
    },

    /** Ask the page to do something and wait for its answer. */
    async send(type, payload = {}, timeoutMs = 60_000) {
      await ensurePage();
      const cmd = { id: randomUUID(), type, ...payload };
      const answer = new Promise((done, fail) => {
        const timer = setTimeout(() => { pending.delete(cmd.id); fail(new Error(`The preview tab did not answer "${type}" in time. Is it still open?`)); }, timeoutMs);
        pending.set(cmd.id, { done, fail, timer });
      });
      const next = waiting.shift();
      if (next) { clearTimeout(next.timer); give(next.res, cmd); } else queue.push(cmd);
      return answer;
    },

    /** The studio's address for the agent's own browser. From now on no other browser is opened for it. */
    studioForAgent() { hold = true; return url; },
    connected: () => tab !== null && connected(),

    /** Have the studio, scene and all, in the person's Chrome, where the new tab extension is. False if it already was, or did not arrive. */
    async moveToChrome() {
      if (tabFrom === 'server' && connected()) return false;
      const arrived = new Promise((done) => { const t = setTimeout(() => done(false), Math.min(15_000, connectWaitMs)); onTab.push(() => { clearTimeout(t); done(tabFrom === 'server'); }); });
      lastOpened = Date.now();
      open(chromeUrl);
      return arrived;
    },

    /** The next thing the person types in the studio, or null when the time is up. */
    nextAsk(ms, signal) {
      if (asks.length) return Promise.resolve(asks.shift());
      return new Promise((done) => {
        const end = (words) => { clearTimeout(timer); const i = listeners.indexOf(end); if (i >= 0) listeners.splice(i, 1); done(words); };
        const timer = setTimeout(() => end(null), ms);
        listeners.push(end);
        signal?.addEventListener('abort', () => end(null), { once: true });
      });
    },
    putBack(words) { asks.unshift(words); },

    async close() {
      for (const ear of listeners.splice(0)) ear(null);
      for (const w of waiting.splice(0)) { clearTimeout(w.timer); w.res.writeHead(204); w.res.end(); }
      for (const job of pending.values()) { clearTimeout(job.timer); job.fail(new Error('The server is shutting down.')); }
      pending.clear();
      server.closeAllConnections?.();
      await new Promise((done) => server.close(done));
    },
  };
}
