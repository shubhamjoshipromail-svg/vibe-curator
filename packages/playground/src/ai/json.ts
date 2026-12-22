/** Pull the one JSON object out of a model's answer, whether or not it wrapped it in fences or chatter. */
export function extractJson(text: string): unknown {
  const start = text.indexOf('{');
  if (start >= 0) {
    let depth = 0, inString = false, escaped = false;
    for (let i = start; i < text.length; i++) {
      const c = text[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (c === '\\') escaped = true;
        else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) {
        try { return JSON.parse(text.slice(start, i + 1)); } catch { break; }
      }
    }
  }
  throw new Error('The model did not answer in the expected form. Try again, or pick another model under Keys.');
}
