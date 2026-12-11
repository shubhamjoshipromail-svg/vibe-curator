// Builds the page and copies it into this package, so the plugin works
// straight from a git checkout or an npm install with no build step.
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
execFileSync('npm', ['run', 'build'], { cwd: here('../../playground'), stdio: 'inherit' });
rmSync(here('../web'), { recursive: true, force: true });
cpSync(here('../../playground/dist'), here('../web'), { recursive: true });
