// Builds the standalone player script that exported pages carry inside them.
// Runs before dev and build; the output is generated, not committed.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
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
