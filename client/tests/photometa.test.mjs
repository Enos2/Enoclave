// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/photometa.test.mjs
// Purpose : Unit tests for lib/photometa.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stripPhotoMetadata } from '../src/lib/photometa.js';

const segment = (marker, body) => [0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255, ...body];
const text = (s) => [...Buffer.from(s, 'latin1')];
// Exif with one entry (orientation 6), then some "location" text
const exif = [...text('Exif'), 0, 0, 0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, ...text('GPS-HERE')];
const scan = [...segment(0xda, [1, 2]), 9, 0xff, 0, 9, 0xff, 0xd0, 9];
const photo = new Uint8Array([0xff, 0xd8, ...segment(0xe1, exif), ...segment(0xfe, text('comment')), ...segment(0xdb, [5]), ...scan, 0xff, 0xd9, ...text('TRAILING-VIDEO')]);
const read = (bytes) => Buffer.from(bytes).toString('latin1');

test('location, comment and appended data are removed, the picture is kept', () => {
  const out = stripPhotoMetadata(photo);
  for (const gone of ['GPS-HERE', 'comment', 'TRAILING-VIDEO']) assert.ok(!read(out).includes(gone), gone);
  assert.ok(read(out).includes(read(new Uint8Array(scan))));
  assert.deepEqual([...out.subarray(-2)], [0xff, 0xd9]);
});

test('the rotation is kept, and nothing else of the Exif block', () => {
  const out = stripPhotoMetadata(photo);
  assert.deepEqual([...out.subarray(2, 4)], [0xff, 0xe1]);
  assert.equal(out[31], 6);
  assert.deepEqual(stripPhotoMetadata(out), out);
});

test('other files and damaged JPEGs are left alone', () => {
  for (const bytes of [new Uint8Array([1, 2, 3]), photo.subarray(0, 20)]) assert.equal(stripPhotoMetadata(bytes), bytes);
});

// File: client/tests/photometa.test.mjs
// End of file
