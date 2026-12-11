/**
 * Threshold patterns for ordered dithering.
 *
 * These are the reference definitions. The GPU dither shader implements the
 * same formulas, and the in-page self-test compares the two pixel for pixel, so
 * a change here needs the matching change in gl/shaders.ts.
 *
 * Coordinates are whole grid pixels, x to the right and y down from the top.
 */
import type { Scene } from '../scene';
import { BLUE_NOISE_64 } from './blue-noise-64';

export function bayerMatrix(n: 2 | 4 | 8): Float32Array {
  let size = 2;
  let m = [0, 2, 3, 1];
  while (size < n) {
    const next = new Array<number>(size * size * 4);
    const big = size * 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = 4 * m[y * size + x];
        next[y * big + x] = v;
        next[y * big + x + size] = v + 2;
        next[(y + size) * big + x] = v + 3;
        next[(y + size) * big + x + size] = v + 1;
      }
    }
    m = next;
    size = big;
  }
  return Float32Array.from(m, (v) => (v + 0.5) / (n * n));
}

/** Whole steps the pattern has moved. 0 whenever animate is 0. */
export function frameOffset(time: number, animate: number): number {
  return Math.floor(time * 24 * animate);
}

/**
 * Share of a unit cell that lies within distance d of its centre.
 *
 * Using the area, not the distance, as the threshold is what makes a halftone
 * dot cover exactly the share of the cell that the light calls for. Capped just
 * under 1 so pure white never gains a stray dark pixel at a cell corner.
 */
export function spotArea(d: number): number {
  let area = Math.PI * d * d;
  if (d > 0.5) area -= 4 * (d * d * Math.acos(0.5 / d) - 0.5 * Math.sqrt(d * d - 0.25));
  return Math.min(0.9999, area);
}

/**
 * Where the animated pattern sits for a frame count: a tile shift for Bayer and
 * blue noise (every tile size divides 64) and a sideways shift, in cells, for
 * halftone. Wrapped so hours of running, or a caller passing clock time, can
 * neither overflow an integer nor wear away float precision.
 */
export function patternShift(frame: number): { x: number; y: number; cells: number } {
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  return { x: wrap(7 * wrap(frame, 64), 64), y: wrap(13 * wrap(frame, 64), 64), cells: 0.37 * wrap(frame, 4096) };
}

export function makeThreshold(d: Scene['dither'], time: number): (x: number, y: number) => number {
  const shiftBy = patternShift(frameOffset(time, d.animate));

  if (d.mode === 'bayer2' || d.mode === 'bayer4' || d.mode === 'bayer8') {
    const n = d.mode === 'bayer2' ? 2 : d.mode === 'bayer4' ? 4 : 8;
    const m = bayerMatrix(n);
    return (x, y) => m[((y + shiftBy.y) % n) * n + ((x + shiftBy.x) % n)];
  }

  if (d.mode === 'blue-noise') {
    return (x, y) => (BLUE_NOISE_64[((y + shiftBy.y) % 64) * 64 + ((x + shiftBy.x) % 64)] + 0.5) / 256;
  }

  if (d.mode === 'halftone') {
    const a = (d.angle * Math.PI) / 180;
    const cos = Math.cos(a), sin = Math.sin(a);
    const shift = shiftBy.cells * d.cell;
    return (x, y) => {
      const px = x + shift;
      const rx = (px * cos + y * sin) / d.cell;
      const ry = (-px * sin + y * cos) / d.cell;
      const fx = rx - Math.floor(rx) - 0.5;
      const fy = ry - Math.floor(ry) - 0.5;
      return spotArea(Math.sqrt(fx * fx + fy * fy));
    };
  }

  return () => 0.5;
}
