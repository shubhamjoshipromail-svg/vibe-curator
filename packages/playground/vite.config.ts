import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The page imports the engine's source directly, so there is no build step
// between editing the engine and seeing it here. `base: './'` keeps the built
// site working from any path, including GitHub Pages and a local file server.
export default defineConfig({
  base: './',
  resolve: {
    alias: { '@vibe-curator/engine': fileURLToPath(new URL('../engine/src/index.ts', import.meta.url)) },
  },
  server: { port: 5180, strictPort: true },
  test: { environment: 'node', include: ['test/**/*.test.ts'] },
});
