import { expect, it } from 'vitest';
import { defaultScene } from '@vibe-curator/engine';
import { buildAgentPrompt } from '../src/prompt';

it('includes the contract and the current scene', () => {
  const scene = defaultScene({ kind: 'image', ref: 'a.png' });
  const p = buildAgentPrompt(scene);
  expect(p).toContain('vec4 effect(vec2 uv, vec4 src)');
  expect(p).toContain(JSON.stringify(scene, null, 2));
  expect(p.indexOf('Current scene:')).toBeGreaterThan(p.indexOf('vec4 effect'));
  expect(p.startsWith('Write one visual effect for the Vibe Curator scene below.')).toBe(true);
});

it('writes a prompt that sends a description to the person\'s own agent', async () => {
  const { buildScenePrompt } = await import('../src/prompt');
  const p = buildScenePrompt('  a whale in sunlit water ');
  expect(p).toContain('a whale in sunlit water');
  expect(p).toContain('create_generated_scene');
  expect(p).toContain('screenshot');
  expect(p).toMatch(/get_guide/);
  expect(p).not.toMatch(/key/i);
});
