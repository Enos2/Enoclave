// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/chime.test.mjs
// Purpose : Unit tests for lib/chime.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shouldChime } from '../src/lib/chime.js';

const yes = { enabled: true, message: { mine: false }, muted: false, away: true };

test('sounds only for another person\'s message, unmuted, while away', () => {
  assert.equal(shouldChime(yes), true);
  for (const change of [{ enabled: false }, { message: { mine: true } }, { muted: true }, { away: false }, { message: undefined }]) {
    assert.equal(shouldChime({ ...yes, ...change }), false);
  }
});

// File: client/tests/chime.test.mjs
// End of file