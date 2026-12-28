// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/notes.test.mjs
// Purpose : Unit tests for lib/notes.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadNote, noteKey, saveNote } from '../src/lib/notes.js';

test('notes are separate for each user and chat', () => {
  assert.notEqual(noteKey('u1', 'direct', 'x'), noteKey('u2', 'direct', 'x'));
  assert.notEqual(noteKey('u1', 'direct', 'x'), noteKey('u1', 'group', 'x'));
});

test('without browser storage nothing breaks', () => {
  assert.equal(loadNote('k'), '');
  assert.equal(saveNote('k', 'text'), false);
});

// File: client/tests/notes.test.mjs
// End of file