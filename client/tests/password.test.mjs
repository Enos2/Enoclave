// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/password.test.mjs
// Purpose : Unit tests for lib/password.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makePassword } from '../src/lib/password.js';

test('has the asked length and no look-alike characters', () => {
  const all = Array.from({ length: 50 }, () => makePassword(24));
  assert.ok(all.every((p) => p.length === 24 && !/[0O1lI\s]/.test(p)));
  assert.equal(new Set(all).size, 50);
});

// File: client/tests/password.test.mjs
// End of file