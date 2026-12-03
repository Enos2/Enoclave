// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/payload.test.mjs
// Purpose : Automated tests for lib/payload.js, run in Node:  npm test
//           They prove the rules that keep typed messages safe: plain text stays
//           plain; file and voice payloads survive encode -> decode unchanged;
//           everything malformed (a bad id, a key or IV of the wrong length, a
//           negative, fractional or oversized size, another version, another
//           type, broken JSON, a lone marker) becomes 'unknown' instead of being
//           trusted; file names lose path separators, control characters and
//           leading dots and are capped; MIME types must be plain type/subtype;
//           the marker is stripped from typed text; previews and sizes read
//           well.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { toB64 } from '../src/lib/crypto.js';
import {
  MAX_FILE_BYTES,
  asPlainText,
  cleanName,
  decodePayload,
  encodeAttachment,
  formatBytes,
  isPlainText,
  previewOf,
  safeMime,
} from '../src/lib/payload.js';

const id = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
const key = toB64(new Uint8Array(32).fill(7));
const iv = toB64(new Uint8Array(12).fill(9));
const raw = (o) => `\u0001${JSON.stringify(o)}`;

test('plain text stays plain', () => {
  assert.deepEqual(decodePayload('hello'), { kind: 'text', text: 'hello' });
  assert.deepEqual(decodePayload(''), { kind: 'text', text: '' });
  assert.equal(isPlainText('hello'), true);
});

test('attachments survive encode and decode', () => {
  const file = encodeAttachment({ kind: 'file', id, key, iv, name: 'report.pdf', mime: 'application/pdf', size: 1234 });
  assert.equal(isPlainText(file), false);
  assert.deepEqual(decodePayload(file), { kind: 'file', id, key, iv, size: 1234, mime: 'application/pdf', name: 'report.pdf' });

  const voice = encodeAttachment({ kind: 'voice', id, key, iv, mime: 'audio/webm', size: 5000, dur: 12 });
  assert.deepEqual(decodePayload(voice), { kind: 'voice', id, key, iv, size: 5000, mime: 'audio/webm', dur: 12 });
});

test('anything malformed becomes unknown', () => {
  const good = { v: 1, t: 'file', id, key, iv, mime: 'text/plain', size: 10, name: 'a.txt' };
  assert.equal(decodePayload(raw(good)).kind, 'file');
  const bad = [
    { ...good, id: 'nope' },
    { ...good, key: 'short' },
    { ...good, iv: 'short' },
    { ...good, size: -1 },
    { ...good, size: 1.5 },
    { ...good, size: MAX_FILE_BYTES + 1 },
    { ...good, v: 2 },
    { ...good, t: 'poll' },
  ];
  for (const b of bad) assert.equal(decodePayload(raw(b)).kind, 'unknown', JSON.stringify(b));
  assert.equal(decodePayload('\u0001{not json').kind, 'unknown');
  assert.equal(decodePayload('\u0001').kind, 'unknown');
});

test('names, types and the marker are cleaned', () => {
  const name = cleanName('../../etc/pass\\wd\u0000.txt');
  assert.ok(!/[\\/\u0000]/.test(name) && !name.startsWith('.'), name);
  assert.equal(cleanName('a'.repeat(300)).length, 120);
  assert.equal(cleanName(''), 'file');
  assert.equal(cleanName('...'), 'file');
  assert.equal(safeMime('image/png'), 'image/png');
  assert.equal(safeMime('text/html; charset=x'), 'application/octet-stream');
  assert.equal(safeMime(42), 'application/octet-stream');
  assert.equal(asPlainText('\u0001{"x":1}'), '{"x":1}');
  assert.equal(asPlainText('\u0001\u0001abc'), 'abc');
});

test('previews and sizes read well', () => {
  assert.equal(previewOf('hi there'), 'hi there');
  assert.equal(previewOf(encodeAttachment({ kind: 'file', id, key, iv, name: 'cv.pdf', mime: 'application/pdf', size: 1536 })), '📎 cv.pdf (1.5 KB)');
  assert.equal(previewOf(encodeAttachment({ kind: 'voice', id, key, iv, mime: 'audio/webm', size: 10, dur: 75 })), '🎤 Voice message (1:15)');
  assert.equal(previewOf('\u0001{}'), 'Unsupported message');
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');
});

// File: client/tests/payload.test.mjs
// End of file