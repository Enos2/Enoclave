// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/restore.test.mjs
// Purpose : Unit tests for lib/restore.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { restoreText } from '../src/lib/restore.js';

test('an empty box gets the failed text back', () => {
  assert.equal(restoreText('one', '  '), 'one');
});

test('newer typing is kept under the failed text', () => {
  assert.equal(restoreText('one', 'two'), 'one\ntwo');
});

// File: client/tests/restore.test.mjs
// End of file
