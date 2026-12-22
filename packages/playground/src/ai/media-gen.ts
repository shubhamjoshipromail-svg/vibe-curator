/** Wording for music requests, carried over from the original studio. */

/** Instrumental unless the request plainly asks for a voice. */
export function instrumentalOnly(request: string): boolean {
  const r = request.toLowerCase();
  if (/\b(instrumental|no (vocals?|singing|lyrics|voice))\b/.test(r)) return true;
  return !/\b(vocals?|sing(s|ing|er)?|sung|lyrics?|choir|rap(ping|per)?|voice)\b/.test(r);
}

export function musicInput(request: string): string {
  return instrumentalOnly(request)
    ? `Create a 30-second instrumental music track. No vocals, vocal samples, speech, or environmental ambience. ${request}`
    : `Create a 30-second song with prominent vocals. ${request}`;
}

/** Rewrites a request so it names sounds, not artists, and loops cleanly under a picture. */
export const MUSIC_BRIEF_SYSTEM = [
  'Convert a user music request into a concise production prompt for a music-generation model.',
  'Infer musical DNA from any named artists, bands, songs, albums, producers, or eras: instrumentation, tempo, groove, harmony, arrangement, production texture, performance feel, dynamics, and emotional arc.',
  'The output prompt must contain no artist, band, song, album, label, producer, celebrity, or other proper-name references from the request.',
  'Never write "in the style of", "inspired by", "sounds like", or equivalent comparison language.',
  'Do not reproduce lyrics, melodies, titles, or signature phrases associated with a removed reference. Describe transferable musical characteristics only.',
  'Shape a restrained bed that can repeat invisibly. Begin immediately at the established texture: no count-in, opening swell, fanfare, or long fade-in. Maintain stable harmony, dynamics and instrumentation. End in the same musical state it began in.',
  'Match the emotional valence asked for exactly. Dark, lonely, ominous, contemplative or melancholic requests must not become cheerful, jaunty, triumphant or whimsical.',
  'Write 45 to 110 words, usable directly as a music generation prompt.',
].join(' ');

export const MUSIC_BRIEF_SCHEMA = {
  type: 'object',
  properties: { prompt: { type: 'string' }, removedReferences: { type: 'array', items: { type: 'string' } } },
  required: ['prompt', 'removedReferences'],
  additionalProperties: false,
};
