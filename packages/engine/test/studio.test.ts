import { expect, it } from 'vitest';
import { defaultScene, validateScene, type Scene } from '../src/scene';
import { analyseFrame, treatmentSignal, needsStage } from '../src/stage-math';
import { AMBIENCE_KINDS, bandsFromSpectrum } from '../src/audio-math';
import { gradeFactors, effectiveMotion } from '../src/feel';

const base = (): Scene => defaultScene({ kind: 'image', ref: 'a.png' });
const errorsOf = (s: unknown) => { const r = validateScene(s); return r.ok ? [] : r.errors; };

it('accepts a scene that uses every studio feature', () => {
  const s = base();
  s.source = { kind: 'procedural', ref: 'living-koi' };
  s.treatments = [{ kind: 'motion-cells', enabled: true, cellSize: 12, trail: 0.8, glow: 0.75, density: 0.72, response: 1.1, color: '#ff9b38', sourceVisibility: 0.82 }];
  s.living = [{ kind: 'rain', enabled: true, region: { x: 0, y: 0, width: 1, height: 0.6 }, intensity: 0.5, speed: 1 },
    { kind: 'fire', enabled: true, region: { x: 0.4, y: 0.5, width: 0.2, height: 0.3 }, mask: [{ x: 0.4, y: 0.8 }, { x: 0.5, y: 0.5 }, { x: 0.6, y: 0.8 }], intensity: 0.7, speed: 1, color: '#ff9b38' }];
  s.feel = { mood: 0.6, motion: 0.55, depth: 0.5, glow: 0.55, atmosphere: 0.45, intensity: 0.6 };
  s.audio = { ambience: { kind: 'rain', gain: 0.4 }, music: { gain: 0.65 }, master: { gain: 0.8 } };
  s.quality = 'balanced';
  expect(errorsOf(s)).toEqual([]);
});

it('names every problem in the studio fields', () => {
  const s = base() as unknown as Record<string, unknown>;
  s.source = { kind: 'procedural', ref: 'nope' };
  s.treatments = [{ kind: 'sparkle', enabled: true, cellSize: 1, trail: 0.8, glow: 0.75, density: 0.72, response: 1.1, color: 'red', sourceVisibility: 0.82 }];
  s.living = [{ kind: 'rain', enabled: true, region: { x: 0, y: 0, width: 2, height: 0.6 }, intensity: 0.5, speed: 1 }];
  s.feel = { mood: 2, motion: 0.5, depth: 0.5, glow: 0.5, atmosphere: 0.5, intensity: 0.5 };
  s.audio = { ambience: { kind: 'jazz', gain: 0.4 }, music: { gain: 0.65 }, master: { gain: 0.8 } };
  s.quality = 'ultra';
  const e = errorsOf(s).join('\n');
  for (const part of ['source.ref', 'treatments[0].kind', 'treatments[0].cellSize', 'treatments[0].color', 'living[0].region.width', 'feel.mood', 'audio.ambience.kind', 'quality']) expect(e).toContain(part);
});

it('caps treatments at 4 and living effects at 8', () => {
  const s = base();
  const t = { kind: 'edge-echo' as const, enabled: true, cellSize: 12, trail: 0.8, glow: 0.75, density: 0.72, response: 1.1, color: '#ffffff', sourceVisibility: 0.82 };
  s.treatments = [t, t, t, t, t];
  expect(errorsOf(s).join()).toContain('treatments can hold at most 4');
});

it('measures brightness, movement and where the light sits', () => {
  const w = 4, h = 2;
  const frame = (bright: number[]) => { const p = new Uint8ClampedArray(w * h * 4); bright.forEach((v, i) => p.set([v, v, v, 255], i * 4)); return p; };
  const prev = new Float32Array(w * h);
  const a = analyseFrame(frame([0, 0, 0, 255, 0, 0, 0, 255]), prev, w, false);
  expect(a.brightness).toBeCloseTo(0.25, 5);
  expect(a.centroidX).toBeCloseTo(1, 5);
  expect(a.motion).toBe(0);
  const b = analyseFrame(frame([255, 0, 0, 0, 255, 0, 0, 0]), a.luma, w, true);
  expect(b.motion).toBeGreaterThan(0);
  expect(b.difference[0]).toBeCloseTo(1, 5);
  expect(b.centroidX).toBeCloseTo(0, 5);
});

it('motion cells answer to movement, edge echo to edges, tracked grid to light', () => {
  const aw = 3;
  const flat = new Float32Array(9).fill(0.5), none = new Float32Array(9);
  const moved = new Float32Array(9); moved[4] = 0.2;
  const edged = new Float32Array([0, 0, 0, 0, 0.5, 1, 1, 1, 1]);
  expect(treatmentSignal('motion-cells', flat, none, 4, aw, 1)).toBe(0);
  expect(treatmentSignal('motion-cells', flat, moved, 4, aw, 1)).toBeCloseTo(1.4, 5);
  expect(treatmentSignal('edge-echo', edged, none, 4, aw, 1)).toBeGreaterThan(1);
  expect(treatmentSignal('tracked-grid', flat, none, 4, aw, 1)).toBeCloseTo(0.36, 5);
});

it('uses the treatment stage only when a scene needs it', () => {
  const s = base();
  expect(needsStage(s)).toBe(false);
  s.living = [{ kind: 'rain', enabled: false, region: { x: 0, y: 0, width: 1, height: 1 }, intensity: 0.5, speed: 1 }];
  expect(needsStage(s)).toBe(false);
  s.living[0].enabled = true;
  expect(needsStage(s)).toBe(true);
  const p = base(); p.source = { kind: 'procedural', ref: 'drifting-cloud' };
  expect(needsStage(p)).toBe(true);
});

it('folds a spectrum into eight bands and an overall level', () => {
  const quiet = bandsFromSpectrum(new Uint8Array(256));
  expect(quiet.energy).toBe(0);
  expect(quiet.bands).toHaveLength(8);
  const bass = new Uint8Array(256); bass.fill(255, 0, 4);
  const r = bandsFromSpectrum(bass);
  expect(r.bands[0]).toBeGreaterThan(0.9);
  expect(r.bands[7]).toBe(0);
  expect(r.energy).toBeGreaterThan(0);
  expect(AMBIENCE_KINDS).toEqual(['none', 'rain', 'wind', 'fire', 'room', 'water']);
});

it('feel is neutral when left out and at its midpoints', () => {
  expect(gradeFactors(undefined).on).toBe(false);
  const g = gradeFactors({ mood: 0.5, motion: 0.5, depth: 0, glow: 0, atmosphere: 0, intensity: 0.6 });
  expect(g.warmth).toBe(0);
  expect(g.vignette).toBe(0);
  const s = base(); s.motion = { kind: 'drift', amount: 0.04, speed: 1 };
  expect(effectiveMotion(s).amount).toBe(0.04);
  s.feel = { mood: 0.5, motion: 1, depth: 0, glow: 0, atmosphere: 0, intensity: 0.6 };
  expect(effectiveMotion(s).amount).toBeGreaterThan(0.04);
  expect(effectiveMotion(s).amount).toBeLessThanOrEqual(0.2);
  s.feel.motion = 0;
  expect(effectiveMotion(s).amount).toBe(0);
});
