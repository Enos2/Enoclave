// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/format.test.mjs
// Purpose : Unit tests for lib/format.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPieces } from '../src/lib/format.js';

const shape = (text) => formatPieces(text).map((p) => `${p.type}:${p.text}`);

test('bold, italic and code are recognised', () => {
  assert.deepEqual(shape('a *b c* _d_ `e*f`'), ['plain:a ', 'strong:b c', 'plain: ', 'em:d', 'plain: ', 'code:e*f']);
});

test('marks inside words, around spaces or left open stay as typed', () => {
  for (const text of ['my_file_name', '2*3*4', 'a * b * c', '*open', 'e2e_alice_12']) assert.deepEqual(shape(text), [`plain:${text}`]);
});

// File: client/tests/format.test.mjs
// End of file
