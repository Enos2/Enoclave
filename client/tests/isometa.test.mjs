// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/isometa.test.mjs
// Purpose : Unit tests for lib/isometa.js, on small hand-made files.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripPhotoMetadata } from '../src/lib/photometa.js';

const str = (s) => [...Buffer.from(s, 'latin1')];
const num = (n, size) => Array.from({ length: size }, (_, i) => (n >>> (8 * (size - 1 - i))) & 255);
const box = (type, ...parts) => {
  const body = parts.flat();
  return [...num(body.length + 8, 4), ...str(type), ...body];
};
const read = (b) => Buffer.from(b).toString('latin1');

test('a video loses udta and meta, and keeps its size and picture data', () => {
  const movie = new Uint8Array([...box('ftyp', str('isom0000')), ...box('moov', box('udta', str('GPS-HERE')), box('trak', box('meta', str('GPS-TOO')))), ...box('mdat', str('FRAMES'))]);
  const out = stripPhotoMetadata(movie);
  assert.equal(out.length, movie.length);
  assert.ok(!read(out).includes('GPS') && read(out).includes('FRAMES'));
});

test('a HEIC picture loses its Exif item only', () => {
  const ftyp = box('ftyp', str('heic0000'));
  const infe = (id, type) => box('infe', [2, 0, 0, 0], num(id, 2), [0, 0], str(type), [0]);
  const iinf = box('iinf', [0, 0, 0, 0], num(2, 2), infe(1, 'hvc1'), infe(2, 'Exif'));
  const meta = (a, b) => box('meta', [0, 0, 0, 0], iinf, box('iloc', [0, 0, 0, 0], [0x44, 0], num(2, 2), ...[[1, a, 6], [2, b, 8]].map(([id, at, n]) => [...num(id, 2), 0, 0, ...num(1, 2), ...num(at, 4), ...num(n, 4)])));
  const data = ftyp.length + meta(0, 0).length + 8;
  const photo = new Uint8Array([...ftyp, ...meta(data, data + 6), ...box('mdat', str('PIXELSGPS-HERE'))]);
  const out = read(stripPhotoMetadata(photo));
  assert.ok(out.includes('PIXELS') && !out.includes('GPS-HERE'));
});

test('a damaged file is returned as it was', () => {
  const broken = new Uint8Array([...box('ftyp', str('isom0000')), 0, 0, 255, 255, ...str('moov'), 1]);
  assert.equal(stripPhotoMetadata(broken), broken);
});

// File: client/tests/isometa.test.mjs
// End of file
