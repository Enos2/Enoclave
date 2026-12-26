// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/details.test.mjs
// Purpose : Unit tests for lib/details.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detailRows } from '../src/lib/details.js';

const labels = (m) => detailRows(m).map(([label]) => label);

test('an ordinary message shows only when it was sent', () => {
  assert.deepEqual(labels({ mine: true, createdAt: 0 }), ['Sent']);
});

test('edit, disappearing and burn rows appear when they apply', () => {
  const m = { mine: false, createdAt: 0, editedAt: 1000, expiresAt: 2000, burn: 10 };
  assert.deepEqual(labels(m), ['Sent to you', 'Edited', 'Disappears', 'Burn after reading']);
  assert.equal(detailRows(m)[3][1], '10 seconds');
});

// File: client/tests/details.test.mjs
// End of file
