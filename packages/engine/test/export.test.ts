import { expect, it } from 'vitest';
import { buildHtml, encodeGif, indexFrame, mergePatch, dissolve, patchScene, seamFrames, type SceneBundle } from '../src/export';
import { defaultScene, validateScene } from '../src/scene';

const bundle = (): SceneBundle => ({ version: 1, scene: defaultScene({ kind: 'image', ref: 'a</script>.png' }), source: { kind: 'image', dataUrl: 'data:image/png;base64,AAAA' } });

it('writes a looping GIF with one image per frame', () => {
  const frames = [new Uint8Array([0, 1, 1, 0]), new Uint8Array([1, 0, 0, 1]), new Uint8Array([1, 1, 1, 1])];
  const gif = encodeGif(frames, 2, 2, [[0, 0, 0], [255, 255, 255]], 8);
  const text = String.fromCharCode(...gif);
  expect(text.startsWith('GIF89a')).toBe(true);
  expect(gif[6] | (gif[7] << 8)).toBe(2);
  expect(gif[8] | (gif[9] << 8)).toBe(2);
  expect(text).toContain('NETSCAPE2.0');
  expect(gif[gif.length - 1]).toBe(0x3b);
  // Each frame has a graphic control extension (0x21 0xF9 0x04).
  let controls = 0;
  for (let i = 0; i < gif.length - 2; i++) if (gif[i] === 0x21 && gif[i + 1] === 0xf9 && gif[i + 2] === 0x04) controls++;
  expect(controls).toBe(3);
});
it('survives a frame long enough to reset the code table', () => {
  const n = 200 * 200;
  const frame = new Uint8Array(n);
  let seed = 7;
  for (let i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) >>> 0; frame[i] = (seed >>> 16) & 15; }
  const pal = Array.from({ length: 16 }, (_, i) => [i * 16, i * 16, i * 16] as [number, number, number]);
  expect(encodeGif([frame], 200, 200, pal, 8).length).toBeGreaterThan(n / 4);
});
it('turns palette-coloured pixels into palette indexes, scaled by whole pixels', () => {
  const data = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
  expect(Array.from(indexFrame({ width: 2, height: 1, data }, [[0, 0, 0], [255, 255, 255]], 2))).toEqual([0, 0, 1, 1, 0, 0, 1, 1]);
});
it('builds one self-contained page that cannot be broken by its own contents', () => {
  const html = buildHtml(bundle(), 'window.VibePlayer={start(){}};var s="</script>";');
  expect(html.startsWith('<!doctype html>')).toBe(true);
  expect(html).toContain('data:image/png;base64,AAAA');
  expect(html.match(/<\/script>/g)?.length).toBe(3);
  expect(html).not.toMatch(/https?:\/\//);
});
it('merges a patch into a scene without touching what the patch leaves out', () => {
  const s = defaultScene({ kind: 'image', ref: 'a.png' });
  const out = mergePatch(s, { dither: { mode: 'atkinson' }, palette: { kind: 'auto', count: 4 }, effects: [] }) as typeof s;
  expect(out.dither.mode).toBe('atkinson');
  expect(out.dither.grid).toBe(320);
  expect(out.palette).toEqual({ kind: 'auto', count: 4 });
  expect(s.dither.mode).toBe('bayer4');
});

it('a patch can change how a scene moves or sounds by kind alone', () => {
  const s = { ...defaultScene({ kind: 'image', ref: 'x' }), audio: { ambience: { kind: 'none', gain: 0.4 } } };
  const out = mergePatch(s, { motion: { kind: 'flow' }, audio: { ambience: { kind: 'rain' } } }) as typeof s;
  expect(out.motion).toEqual({ ...s.motion, kind: 'flow' });
  expect(out.audio.ambience).toEqual({ kind: 'rain', gain: 0.4 });
});

it('a loop dissolves from the frame after its end into its start, so it does not jump', () => {
  const px = (v: number) => ({ width: 64, height: 64, data: new Uint8ClampedArray(64 * 64 * 4).fill(v) });
  const shareOfNew = (share: number) => dissolve(px(10), px(200), share).data.filter((v) => v === 200).length / (64 * 64 * 4);
  expect(shareOfNew(0)).toBe(0);
  expect(shareOfNew(1)).toBe(1);
  expect(shareOfNew(0.5)).toBeGreaterThan(0.45);
  expect(shareOfNew(0.5)).toBeLessThan(0.55);
  expect(new Set(dissolve(px(10), px(200), 0.5).data)).toEqual(new Set([10, 200])); // never a colour outside the palette
  expect(seamFrames(72, 12)).toBe(10);
  expect(seamFrames(6, 12)).toBe(2);
  expect(seamFrames(1, 12)).toBe(0);
});

it('a patch may set part of the sound or feel on a scene that has none yet', () => {
  const s = defaultScene({ kind: 'image', ref: 'x' });
  delete s.audio; delete s.feel;
  const out = patchScene(s, { audio: { ambience: { kind: 'fire' } }, feel: { mood: 0.8 } });
  expect(validateScene(out)).toMatchObject({ ok: true });
  expect((out as typeof s).audio!.ambience).toEqual({ kind: 'fire', gain: 0.4 });
  expect((patchScene(out as typeof s, { audio: null }) as typeof s).audio).toBeUndefined();
});

it('an effect sent back by name keeps the code it had', () => {
  const s = defaultScene({ kind: 'image', ref: 'x' });
  s.effects = [{ name: 'a', glsl: 'CODE', params: [], intensity: 1, enabled: false }];
  const out = patchScene(s, { effects: [{ name: 'a', enabled: true }] }) as typeof s;
  expect(out.effects).toEqual([{ name: 'a', glsl: 'CODE', params: [], intensity: 1, enabled: true }]);
});
