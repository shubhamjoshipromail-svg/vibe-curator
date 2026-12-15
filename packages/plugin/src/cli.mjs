/**
 * The command line: the same tools as the MCP server, for an agent that has
 * a shell but has not installed anything. `serve` keeps one server running in
 * the background and notes where it is; `call` sends it one tool call.
 */
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const homeDir = (env = process.env) => env.VIBE_HOME || join(homedir(), '.vibe-curator');
const sessionFile = (home) => join(home, 'session.json');

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (err) { return err?.code === 'EPERM'; }
}

/** The running server, or null. A note left by a server that has gone is ignored. */
export function readSession(home) {
  try {
    const s = JSON.parse(readFileSync(sessionFile(home), 'utf8'));
    return Number.isInteger(s.port) && typeof s.token === 'string' && Number.isInteger(s.pid) && alive(s.pid) ? s : null;
  } catch { return null; }
}

export function writeSession(home, session) {
  mkdirSync(home, { recursive: true });
  writeFileSync(sessionFile(home), JSON.stringify(session), { mode: 0o600 });
  try { chmodSync(sessionFile(home), 0o600); } catch { /* a file system without modes */ }
}

export function clearSession(home) { rmSync(sessionFile(home), { force: true }); }

const scalar = (v) => (v === 'true' ? true : v === 'false' ? false : v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v);

/** Arguments for a tool: `--json '{...}'`, `--file args.json`, or key=value pairs. `x_file=path` reads x from a file. */
export function readCallArgs(argv) {
  let out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json' || a === '--file') {
      const raw = a === '--json' ? argv[++i] : readFileSync(argv[++i], 'utf8');
      let parsed;
      try { parsed = JSON.parse(raw ?? ''); } catch { throw new Error(`The arguments are not valid JSON: ${String(raw).slice(0, 80)}`); }
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('The arguments must be a JSON object, like {"format":"html"}.');
      out = { ...out, ...parsed };
    } else if (a.includes('=')) {
      const at = a.indexOf('=');
      out[a.slice(0, at)] = scalar(a.slice(at + 1));
    } else throw new Error(`Did not understand "${a}". Give arguments as key=value, --json '{...}' or --file args.json.`);
  }
  for (const key of Object.keys(out)) {
    if (key.endsWith('_file') && typeof out[key] === 'string') { out[key.slice(0, -5)] = readFileSync(out[key], 'utf8'); delete out[key]; }
  }
  return out;
}

/** Turn a tool's answer into something to print. Pictures are saved, because a terminal cannot show them. */
export function renderResult(result, shotsDir) {
  const lines = [];
  for (const part of result?.content ?? []) {
    if (part.type === 'text') lines.push(part.text);
    else if (part.type === 'image') {
      mkdirSync(shotsDir, { recursive: true });
      const path = join(shotsDir, `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${(part.mimeType ?? 'image/png').split('/')[1]}`);
      writeFileSync(path, Buffer.from(part.data, 'base64'));
      lines.push(`Saved the picture to ${path}\nOpen that file to look at it.`);
    }
  }
  return { text: lines.join('\n'), failed: Boolean(result?.isError) };
}

export async function callTool(session, tool, args) {
  const res = await fetch(`http://127.0.0.1:${session.port}/cli/call`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Vibe-Cli': session.token }, body: JSON.stringify({ tool, arguments: args }),
  });
  if (!res.ok) throw new Error(`The server refused the call (${res.status}). Run "vibe-curator stop" and try again.`);
  return res.json();
}

/** The running server, starting one in the background if there is none. */
export async function ensureServer(bin, home, env = process.env) {
  const running = readSession(home);
  if (running) return running;
  if (!existsSync(home)) mkdirSync(home, { recursive: true });
  spawn(process.execPath, [bin, 'serve'], { detached: true, stdio: 'ignore', env }).unref();
  for (let i = 0; i < 100; i++) {
    await new Promise((r) => setTimeout(r, 100));
    const s = readSession(home);
    if (s) return s;
  }
  throw new Error('The server did not start. Run "vibe-curator serve" in a terminal to see why.');
}
