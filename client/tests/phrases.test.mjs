// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/phrases.test.mjs
// Purpose : Unit tests for lib/phrases.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPhrase } from '../src/lib/phrases.js';

test('trims, skips blanks and repeats, and stops at ten', () => {
  assert.deepEqual(addPhrase([], '  hi  '), ['hi']);
  assert.deepEqual(addPhrase(['hi'], 'hi'), ['hi']);
  assert.deepEqual(addPhrase([], '   '), []);
  const full = Array.from({ length: 10 }, (_, i) => `p${i}`);
  assert.equal(addPhrase(full, 'more'), full);
});

// File: client/tests/phrases.test.mjs
// End of file