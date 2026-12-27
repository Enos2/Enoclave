// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/chatfilter.test.mjs
// Purpose : Unit tests for lib/chatfilter.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nameMatches } from '../src/lib/chatfilter.js';

test('matches any part of a name, ignoring case and a leading @', () => {
  assert.equal(nameMatches('Weekend Plans', 'plan'), true);
  assert.equal(nameMatches('amina', ' @AMI '), true);
  assert.equal(nameMatches('amina', 'bob'), false);
});

test('an empty filter shows everything', () => {
  assert.equal(nameMatches('amina', ''), true);
});

// File: client/tests/chatfilter.test.mjs
// End of file
