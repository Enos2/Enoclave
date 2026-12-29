// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/calc.test.mjs
// Purpose : Unit tests for lib/calc.js and lib/allsearch.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchChats } from '../src/lib/allsearch.js';
import { calculate } from '../src/lib/calc.js';

test('calculates with the usual order and rejects anything else', () => {
  assert.equal(calculate('= 2 + 3 * (4 - 1)'), 11);
  assert.equal(calculate('=0.1+0.2'), 0.3);
  for (const bad of ['2+2', '=1/0', '=2+', '=alert(1)', '=(1']) assert.equal(calculate(bad), null, bad);
});

test('searches all chats, newest first, without showing spoilers', () => {
  const chat = (id, at, text) => ({ kind: 'chat', id, name: id, messages: [{ id: `${id}1`, mine: false, createdAt: at, text }] });
  const chats = [chat('a', 1, 'lunch today'), chat('b', 2, 'lunch ||secret||')];
  assert.deepEqual(searchChats(chats, 'lunch').map((r) => r.chatId), ['b', 'a']);
  assert.equal(searchChats(chats, 'secret').length, 0);
});

// File: client/tests/calc.test.mjs
// End of file
