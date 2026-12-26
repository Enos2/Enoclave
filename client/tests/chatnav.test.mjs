// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/chatnav.test.mjs
// Purpose : Unit tests for lib/chatnav.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { neighbour } from '../src/lib/chatnav.js';

const list = ['#/chat/a', '#/chat/b', '#/group/c'];

test('moves down and up and wraps at the ends', () => {
  assert.equal(neighbour(list, '#/chat/a', 1), '#/chat/b');
  assert.equal(neighbour(list, '#/group/c', 1), '#/chat/a');
  assert.equal(neighbour(list, '#/chat/a', -1), '#/group/c');
});

test('from another page it starts at the matching end', () => {
  assert.equal(neighbour(list, '#/settings', 1), '#/chat/a');
  assert.equal(neighbour(list, '#/settings', -1), '#/group/c');
  assert.equal(neighbour([], '#/', 1), null);
});

// File: client/tests/chatnav.test.mjs
// End of file
