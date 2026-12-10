import { EFFECT_CONTRACT, type Scene } from '@vibe-curator/engine';

/** Text a person can paste into any agent to get an effect written for the scene on screen. */
export function buildAgentPrompt(scene: Scene): string {
  return [
    'Write one visual effect for the Vibe Curator scene below.',
    '',
    EFFECT_CONTRACT,
    '',
    'Current scene:',
    JSON.stringify(scene, null, 2),
    '',
    'Reply with the effect function, a kebab-case name, one line of notes, and up to four labelled params (label, min, max, value).',
  ].join('\n');
}
