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

/** Text a person can paste into their own coding agent to have a scene drawn, with nothing else to pay for. */
export function buildScenePrompt(description: string): string {
  return [
    `Draw this as a living scene with the vibe-curator tools: ${description.trim()}`,
    '',
    'Call get_guide first and follow its rules for a generated scene.',
    'Write the scene with create_generated_scene, then take a screenshot and look at it.',
    'Fix what is wrong (wrong direction of movement, a missing reflection, an empty frame, the subject drifting out of view) by sending the same name again, and repeat until it matches the description.',
    'Give it up to four sliders a person would want, then tell me it is ready.',
  ].join('\n');
}
