// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/reminders.test.mjs
// Purpose : Unit tests for lib/reminders.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dueReminders, nextDue, readReminders } from '../src/lib/reminders.js';

const list = [{ messageId: 'a', due: 10 }, { messageId: 'b', due: 30 }];

test('damaged or foreign storage gives no reminders', () => {
  const good = { kind: 'direct', id: 'a', messageId: 'm', due: 1 };
  assert.deepEqual(readReminders(JSON.stringify([good, { kind: 'x' }])), [good]);
  for (const raw of [null, '{', '{}', '[null]']) assert.deepEqual(readReminders(raw), []);
});

test('splits reminders into due and upcoming', () => {
  assert.deepEqual(dueReminders(list, 10).map((r) => r.messageId), ['a']);
  assert.equal(nextDue(list, 10), 30);
  assert.equal(nextDue(list, 30), null);
});

// File: client/tests/reminders.test.mjs
// End of file
