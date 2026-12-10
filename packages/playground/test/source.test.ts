import { expect, it } from 'vitest';
import { containSize, kindOfFile, parseHexList } from '../src/source';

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
