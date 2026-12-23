#!/usr/bin/env node
/**
 * vibe-curator: the agent plugin.
 *
 *   vibe-curator                       speak MCP on stdin/stdout (an agent that has it installed)
 *   vibe-curator call <tool> [args]    run one tool from a shell, starting a background server if needed
 *   vibe-curator tools                 list the tools and what each takes
 *   vibe-curator stop                  stop the background server
 *   vibe-curator --open                just open the page in the browser
 *   vibe-curator --help
 *
 * VIBE_PORT picks the port (default: any free one).
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { createBridge, keysFromEnv } from '../src/bridge.mjs';
import { createMcp, TOOLS, FIRST_CONVERSATION } from '../src/mcp.mjs';
import { callTool, clearSession, ensureServer, homeDir, readCallArgs, readSession, renderResult, writeSession } from '../src/cli.mjs';
import { join } from 'node:path';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`vibe-curator  Describe a scene and your own agent draws it, live. It also turns pictures and clips into living, dithered scenes.

  vibe-curator                      run as an MCP server for your agent (stdin/stdout)
  vibe-curator call <tool> [args]   run one tool; args as key=value, --json '{...}' or --file args.json
  vibe-curator tools                list the tools
  vibe-curator stop                 stop the background server that "call" started
  vibe-curator --open               open the page in your browser and keep serving it

Everything runs on this machine. VIBE_PORT chooses the port; VIBE_BROWSER=default opens your default browser instead of Chrome; VIBE_BROWSER=none opens nothing and prints the address.`);
  process.exit(0);
}

const home = homeDir();
const self = fileURLToPath(import.meta.url);

if (args[0] === 'tools') {
  console.log(`${FIRST_CONVERSATION}\n\nTools (call one with: vibe-curator call <tool> key=value ...):\n`);
  for (const t of TOOLS) {
    const props = Object.entries(t.inputSchema.properties ?? {}).map(([k, v]) => `    ${k}${(t.inputSchema.required ?? []).includes(k) ? ' (required)' : ''}: ${v.description ?? v.type}`);
    console.log(`${t.name}\n  ${t.description}\n${props.join('\n')}${props.length ? '\n' : ''}`);
  }
  console.log('Shader code is easier from a file: glsl_file=/absolute/path/scene.glsl\nA screenshot is saved as a file and its path is printed: open it to look.');
  process.exit(0);
}

if (args[0] === 'stop') {
  const s = readSession(home);
  if (s) { try { process.kill(s.pid); } catch { /* already gone */ } }
  clearSession(home);
  console.log(s ? 'Stopped.' : 'Nothing was running.');
  process.exit(0);
}

if (args[0] === 'call') {
  try {
    if (!args[1]) throw new Error('Name a tool: vibe-curator call <tool> [args]. See: vibe-curator tools');
    const out = renderResult(await callTool(await ensureServer(self, home), args[1], readCallArgs(args.slice(2))), join(home, 'shots'));
    console.log(out.text);
    process.exit(out.failed ? 1 : 0);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

const webDir = [here('../web'), here('../../playground/dist')].find((d) => existsSync(`${d}/index.html`));
if (!webDir) {
  console.error('vibe-curator: the page is missing. From a git checkout run: npm --prefix packages/plugin run build:web');
  process.exit(1);
}

function openBrowser(url) {
  // VIBE_BROWSER=none: say where the page is and let the person (or a test) open it.
  if (process.env.VIBE_BROWSER === 'none') { console.error(`vibe-curator: open ${url}`); return; }
  const usual = process.platform === 'darwin' ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : ['xdg-open', [url]];
  // Chrome first, because that is where the new tab extension lives; the usual browser when Chrome is not there.
  const chrome = process.env.VIBE_BROWSER === 'default' ? null
    : process.platform === 'darwin' ? ['open', ['-a', 'Google Chrome', url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', 'chrome', url]]
    : ['google-chrome', [url]];
  const run = ([cmd, cmdArgs], otherwise) => {
    try {
      const child = spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true });
      child.on('error', () => otherwise?.());
      child.on('exit', (code) => { if (code) otherwise?.(); });
      child.unref();
    } catch { otherwise?.(); /* the error message tells the agent the address */ }
  };
  if (chrome) run(chrome, () => run(usual)); else run(usual);
}

const bridge = await createBridge({ webDir, port: Number(process.env.VIBE_PORT) || 0, open: openBrowser, connectWaitMs: process.env.VIBE_BROWSER === 'none' ? 3000 : undefined, keys: keysFromEnv(process.env) });

if (args[0] === 'serve') {
  // One long-running server for "call". Its address and token are noted where only this user can read them.
  const mcp = createMcp(bridge);
  const token = bridge.allowCli(async (tool, toolArgs) => (await mcp.handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: toolArgs } })).result);
  writeSession(home, { port: bridge.port, token, pid: process.pid, url: bridge.url.split('#')[0] });
  const end = async () => { clearSession(home); await bridge.close(); process.exit(0); };
  process.on('SIGTERM', end);
  process.on('SIGINT', end);
  console.error(`vibe-curator: serving on ${bridge.url.split('#')[0]}`);
} else if (args.includes('--open')) {
  const plain = bridge.url.split('#')[0];
  console.log(`Vibe Curator is at ${plain}  (Ctrl+C to stop)`);
  openBrowser(plain);
} else {
  // stdout carries the protocol and nothing else; anything for a person goes to stderr.
  console.error(`vibe-curator: preview at ${bridge.url}`);
  const mcp = createMcp(bridge);
  const lines = createInterface({ input: process.stdin });
  lines.on('line', async (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); }
    catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'); return; }
    const answer = await mcp.handle(msg);
    if (answer) process.stdout.write(JSON.stringify(answer) + '\n');
  });
  lines.on('close', async () => { await bridge.close(); process.exit(0); });
}
