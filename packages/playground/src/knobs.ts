/**
 * Editing a scene after it is made, without redoing it.
 *
 * A generated scene is a short program. Three small, exact changes to that
 * program cover most of what a person wants next: move a number it named,
 * swap a colour it used, or replace one piece of code. Each is a change to
 * the text; the page compiles the result and keeps the old picture if it fails.
 */

export interface NumberKnob { name: string; label: string; value: number; min: number; max: number }
export interface ColourKnob { hex: string; uses: number }
export interface CodeEdit { find: string; replace: string }

// const float NAME = 0.03; // what it is
const NUMBER = /^([ \t]*const\s+float\s+([A-Za-z_]\w*)\s*=\s*)(-?\d*\.?\d+(?:[eE]-?\d+)?)(\s*;[ \t]*(?:\/\/[ \t]*(.*?))?[ \t]*)$/gm;
const COLOUR = /vec3\(\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\s*\)/g;

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const fromName = (name: string) => sentence(name.replace(/_/g, ' ').trim().toLowerCase());
/** GLSL wants a float written with a point. */
const float = (v: number, digits = 4) => { const s = String(Number(v.toPrecision(digits))); return /[.e]/.test(s) ? s : `${s}.0`; };

/** The numbers the scene's author named at the top level, as sliders. */
export function findNumbers(glsl: string): NumberKnob[] {
  return [...glsl.matchAll(NUMBER)].map((m) => {
    const value = Number(m[3]);
    const [min, max] = value > 0 ? [0, value * 3] : value < 0 ? [value * 3, 0] : [-1, 1];
    return { name: m[2], label: m[5] ? sentence(m[5].replace(/\.$/, '')) : fromName(m[2]), value, min, max };
  });
}

export function setNumber(glsl: string, name: string, value: number): string {
  return glsl.replace(NUMBER, (all, head: string, found: string, _old: string, tail: string) => (found === name ? `${head}${float(value)}${tail}` : all));
}

const hexOf = (r: number, g: number, b: number) => `#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`;

/** The colours written into the scene, most used first. Triples that cannot be colours (a part above 1) are left out. */
export function findColours(glsl: string): ColourKnob[] {
  const seen = new Map<string, number>();
  for (const m of glsl.matchAll(COLOUR)) {
    const parts = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (parts.some((c) => c > 1)) continue;
    const hex = hexOf(parts[0], parts[1], parts[2]);
    seen.set(hex, (seen.get(hex) ?? 0) + 1);
  }
  return [...seen].map(([hex, uses]) => ({ hex, uses })).sort((a, b) => b.uses - a.uses);
}

/** Swap one colour for another, everywhere it is written. */
export function setColour(glsl: string, from: string, to: string): string {
  const rgb = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(to);
  if (!rgb) return glsl;
  const next = `vec3(${rgb.slice(1).map((h) => float(Number((parseInt(h, 16) / 255).toFixed(3)))).join(', ')})`;
  return glsl.replace(COLOUR, (all, r: string, g: string, b: string) => (
    [r, g, b].every((c) => Number(c) <= 1) && hexOf(Number(r), Number(g), Number(b)) === from.toLowerCase() ? next : all));
}

/** Replace pieces of the code. Each piece must be found in exactly one place, so an edit can never land somewhere unintended. */
export function applyEdits(glsl: string, edits: unknown): { ok: true; glsl: string } | { ok: false; error: string } {
  if (!Array.isArray(edits) || !edits.length) return { ok: false, error: 'Give at least one edit: {"find":"text in the code","replace":"what to put there"}.' };
  let out = glsl;
  for (let i = 0; i < edits.length; i++) {
    const e = edits[i] as Partial<CodeEdit> | null;
    if (!e || typeof e.find !== 'string' || typeof e.replace !== 'string' || !e.find) return { ok: false, error: `Edit ${i + 1}: needs "find" (text in the code) and "replace".` };
    const places = out.split(e.find).length - 1;
    if (places === 0) return { ok: false, error: `Edit ${i + 1}: the text to find was not found in the code. Copy it exactly, spaces included.` };
    if (places > 1) return { ok: false, error: `Edit ${i + 1}: the text to find appears in ${places} places. Include more of the line so it matches one.` };
    out = out.replace(e.find, () => e.replace as string);
  }
  return { ok: true, glsl: out };
}
