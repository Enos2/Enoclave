// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/spoiler.test.mjs
// Purpose : Unit tests for spoilers (lib/spoiler.js and lib/format.js).
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPieces } from '../src/lib/format.js';
import { hideSpoilers } from '../src/lib/spoiler.js';

test('a spoiler is its own piece and is masked in previews', () => {
  assert.deepEqual(formatPieces('end: ||he dies||').map((p) => p.type), ['plain', 'spoiler']);
  assert.equal(hideSpoilers('end: ||he dies||'), 'end: ▒▒▒');
});

test('a logical "or" in a sentence is not a spoiler', () => {
  assert.equal(hideSpoilers('a || b || c'), 'a || b || c');
});

// File: client/tests/spoiler.test.mjs
// End of file