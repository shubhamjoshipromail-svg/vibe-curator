#!/usr/bin/env node
/**
 * vibe-curator: the agent plugin.
 *
 *   vibe-curator            speak MCP on stdin/stdout (what an agent runs)
 *   vibe-curator --open     just open the page in the browser
 *   vibe-curator --help
 *
 * VIBE_PORT picks the port (default: any free one).
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { createBridge, keysFromEnv } from '../src/bridge.mjs';
import { createMcp } from '../src/mcp.mjs';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log('vibe-curator  Turn any picture or clip into a living, dithered scene.\n\n  vibe-curator          run as an MCP server for your agent (stdin/stdout)\n  vibe-curator --open   open the page in your browser and keep serving it\n\nEverything runs on this machine. Set VIBE_PORT to choose the port.');
  process.exit(0);
}

const webDir = [here('../web'), here('../../playground/dist')].find((d) => existsSync(`${d}/index.html`));
if (!webDir) {
  console.error('vibe-curator: the page is missing. From a git checkout run: npm --prefix packages/plugin run build:web');
  process.exit(1);
}

function openBrowser(url) {
  const [cmd, cmdArgs] = process.platform === 'darwin' ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : ['xdg-open', [url]];
  try { spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch { /* the error message tells the agent the address */ }
}

const bridge = await createBridge({ webDir, port: Number(process.env.VIBE_PORT) || 0, open: openBrowser, keys: keysFromEnv(process.env) });

if (args.includes('--open')) {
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
