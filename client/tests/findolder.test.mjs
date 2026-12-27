// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/findolder.test.mjs
// Purpose : Unit tests for lib/findolder.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findOlder } from '../src/lib/findolder.js';

function chat(total) {
  let loaded = 0;
  return {
    find: () => (loaded >= 2 ? 'message' : null),
    canLoad: () => loaded < total,
    load: async () => { loaded += 1; },
    count: () => loaded,
  };
}

test('loads only as many pages as it takes', async () => {
  const c = chat(5);
  assert.equal(await findOlder(c), 'message');
  assert.equal(c.count(), 2);
});

test('gives up when there is nothing more, or at the page limit', async () => {
  assert.equal(await findOlder(chat(1)), null);
  const c = chat(5);
  assert.equal(await findOlder({ ...c, pages: 1 }), null);
});

// File: client/tests/findolder.test.mjs
// End of file
