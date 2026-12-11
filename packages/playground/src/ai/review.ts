/**
 * Numbers about a few frames of a generated scene, worked out before a model
 * is asked to look at them. A model is a poor judge of "is this too dark";
 * a mean is not.
 */
export interface Frame { width: number; height: number; data: Uint8ClampedArray | Uint8Array }
export interface FrameStats {
  /** Mean brightness of the first frame, 0 to 1. */
  brightness: number;
  /** Share of the first frame that is near black. */
  dark: number;
  /** Share of the picture that differs between the first frame and the last. */
  moving: number;
}

const luma = (d: Frame['data'], i: number) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;

export function frameStats(frames: Frame[]): FrameStats {
  const first = frames[0], last = frames[frames.length - 1];
  const n = first.width * first.height;
  let sum = 0, dark = 0, moved = 0;
  for (let i = 0; i < n; i++) {
    const a = luma(first.data, i * 4);
    sum += a;
    if (a < 0.08) dark++;
    if (Math.abs(a - luma(last.data, i * 4)) > 0.06) moved++;
  }
  return { brightness: sum / n, dark: dark / n, moving: moved / n };
}

export function statNotes(s: FrameStats): string {
  const notes: string[] = [];
  if (s.brightness < 0.12) notes.push(`Mean brightness is ${s.brightness.toFixed(2)} of 1: very dark, the subject is probably lost.`);
  if (s.dark > 0.7) notes.push(`${Math.round(s.dark * 100)}% of the picture is near black: large empty areas.`);
  if (s.moving < 0.01) notes.push('Nothing visibly moves between the first frame and the last.');
  else if (s.moving < 0.05) notes.push(`Only ${Math.round(s.moving * 100)}% of the picture changes between the first frame and the last: most of it is static.`);
  return notes.length ? notes.join(' ') : 'No problems measured: brightness, empty area and amount of movement are in a normal range.';
}
