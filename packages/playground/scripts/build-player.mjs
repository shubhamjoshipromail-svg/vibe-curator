// Builds the standalone player script that exported pages carry inside them.
// Runs before dev and build; the output is generated, not committed.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
mkdirSync(here('../src/generated'), { recursive: true });
await build({
  entryPoints: [here('../src/player-entry.ts')],
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2022',
  alias: { '@vibe-curator/engine': here('../../engine/src/index.ts') },
  outfile: here('../src/generated/player.txt'),
  logLevel: 'error',
});

// The scene inside a chat: one file with its script and style in it, because the frame it runs in has no network.
const { outputFiles: [script] } = await build({
  entryPoints: [here('../src/inline-entry.ts')], bundle: true, format: 'iife', minify: true, target: 'es2022', write: false, logLevel: 'error',
  alias: { '@vibe-curator/engine': here('../../engine/src/index.ts') },
});
writeFileSync(here('../public/inline.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vibe Curator</title><style>
:root{color-scheme:light dark}*{box-sizing:border-box}
body{margin:0;font:14px var(--font-sans,system-ui,sans-serif);color:light-dark(#1b1a17,#ece6dd);display:flex;flex-direction:column;gap:10px;padding:2px}
canvas{display:block;width:100%;aspect-ratio:16/9;border-radius:10px;background:#08070c;image-rendering:pixelated}
.note{margin:0;white-space:pre-line}.note:empty{display:none}.chips{display:flex;flex-wrap:wrap;gap:6px}
button,input[type=text]{font:inherit;color:inherit;border:1px solid light-dark(#0003,#fff3);border-radius:8px;background:light-dark(#fff8,#fff1);padding:6px 10px}
button{cursor:pointer}button:hover{background:light-dark(#0001,#fff3)}button[aria-pressed=true]{border-color:#e8794a}
:focus-visible{outline:2px solid #e8794a;outline-offset:1px}
.ask{display:flex;gap:6px}.ask input{flex:1;min-width:0}
.knobs{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px 16px}.knobs label{display:grid;gap:2px}.field-head{display:flex;justify-content:space-between}.readout{opacity:.65}.knobs input{width:100%;accent-color:#e8794a}
</style></head><body><script>${script.text.replace(/<\/script/gi, '<\\/script')}</script></body></html>
`);
