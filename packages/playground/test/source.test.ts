import { expect, it } from 'vitest';
import { containSize, createSourceSlot, kindOfFile, parseHexList, parsePastedEffect } from '../src/source';

it('sorts files by MIME type', () => {
  expect(kindOfFile('image/png')).toBe('image');
  expect(kindOfFile('video/mp4')).toBe('video');
  expect(kindOfFile('application/pdf')).toBe('unsupported');
  expect(kindOfFile('')).toBe('unsupported');
});
it('splits a typed colour list on commas and spaces', () => {
  expect(parseHexList('#000000, #ffffff  #ff0000')).toEqual(['#000000', '#ffffff', '#ff0000']);
  expect(parseHexList('  ')).toEqual([]);
});
it('fits the picture inside the stage without cropping it', () => {
  expect(containSize(1000, 500, 1600, 1600)).toEqual({ width: 500, height: 500 });
  expect(containSize(500, 1000, 1600, 800)).toEqual({ width: 500, height: 250 });
  expect(containSize(800, 600, 0, 0)).toEqual({ width: 800, height: 600 });
});

const held = (log: string[], name: string) => ({ name, release: () => { log.push(name); } });

it('releases the old source when a new one takes its place', () => {
  const log: string[] = [];
  const slot = createSourceSlot<ReturnType<typeof held>>();
  expect(slot.accept(slot.begin(), held(log, 'a'))).toBe(true);
  expect(slot.accept(slot.begin(), held(log, 'b'))).toBe(true);
  expect(log).toEqual(['a']);
  expect(slot.current()?.name).toBe('b');
});
it('drops a slow load that finishes after a newer one was started', () => {
  const log: string[] = [];
  const slot = createSourceSlot<ReturnType<typeof held>>();
  const slow = slot.begin();
  const fast = slot.begin();
  expect(slot.accept(fast, held(log, 'fast'))).toBe(true);
  expect(slot.accept(slow, held(log, 'slow'))).toBe(false);
  expect(log).toEqual(['slow']);
  expect(slot.current()?.name).toBe('fast');
});

it('recognises a scene file by name or type', () => {
  expect(kindOfFile('application/json', 'koi.vibe.json')).toBe('scene');
  expect(kindOfFile('', 'koi.vibe.json')).toBe('scene');
  expect(kindOfFile('application/json', 'data.json')).toBe('scene');
  expect(kindOfFile('image/png', 'a.png')).toBe('image');
  expect(kindOfFile('audio/mpeg', 'song.mp3')).toBe('audio');
});
it('reads an effect pasted as JSON or as bare shader code', () => {
  const glsl = 'vec4 effect(vec2 uv, vec4 src){ return src; }';
  expect(parsePastedEffect(JSON.stringify({ name: 'x', glsl, params: [{ label: 'A', min: 0, max: 1, value: 0.5 }] }))).toEqual(
    { name: 'x', glsl, params: [{ label: 'A', min: 0, max: 1, value: 0.5 }], intensity: 1, enabled: true });
  expect(parsePastedEffect('```glsl\n' + glsl + '\n```')).toEqual({ name: 'pasted-effect', glsl, params: [], intensity: 1, enabled: true });
  expect(() => parsePastedEffect('   ')).toThrow('Paste an effect first.');
});
