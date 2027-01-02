// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/localdata.test.mjs
// Purpose : Unit tests for lib/localdata.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearExtras, clearUser } from '../src/lib/localdata.js';

test('removes only what the extra features saved', () => {
  const data = new Map([['enoclave.note.u.direct.x', 'n'], ['enoclave.phrases', '[]'], ['enoclave.keys', 'k'], ['other', 'o']]);
  const storage = { get length() { return data.size; }, key: (i) => [...data.keys()][i], removeItem: (k) => data.delete(k) };
  assert.equal(clearExtras(storage), 2);
  assert.deepEqual([...data.keys()], ['enoclave.keys', 'other']);
});

test('deleting an account removes only what that account saved', () => {
  const data = new Map([['enoclave.note.u1.direct.x', 'n'], ['enoclave.phrases.u1', '[]'], ['enoclave.reminders.u1', '[]'], ['enoclave.phrases.u2', '[]'], ['enoclave.textSize', 'large']]);
  clearUser('u1', { get length() { return data.size; }, key: (i) => [...data.keys()][i], removeItem: (k) => data.delete(k) });
  assert.deepEqual([...data.keys()], ['enoclave.phrases.u2', 'enoclave.textSize']);
});

// File: client/tests/localdata.test.mjs
// End of file
