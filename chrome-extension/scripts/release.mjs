// Copies the build into the plugin as THE extension people run, next to the store's copy of the same version.
// A released version never changes: scenes are made to fit it, not the other way round (AGENTS.md, "The Chrome extension").
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const from = resolve('dist'), to = resolve('../packages/plugin/extension');
const files = (dir) => readdirSync(dir, { recursive: true }).map(String).filter((f) => statSync(join(dir, f)).isFile()).sort();
const version = (dir) => JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')).version;
if (existsSync(join(to, 'manifest.json')) && version(to) === version(from)) {
  const same = files(from).join() === files(to).join() && files(from).every((f) => readFileSync(join(from, f)).equals(readFileSync(join(to, f))));
  if (!same) throw new Error(`Version ${version(to)} is already released and this build differs from it. Raise the version in package.json and public/manifest.json first, and only if the player itself has to change.`);
}
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log(`Released ${version(to)} to ${relative(resolve('..'), to)}`);
