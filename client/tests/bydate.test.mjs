// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/bydate.test.mjs
// Purpose : Unit tests for lib/bydate.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstFrom, mayBeEarlier, startOfDate } from '../src/lib/bydate.js';

const at = (day, hour) => ({ id: `${day}-${hour}`, createdAt: new Date(2026, 11, day, hour).getTime() });
const list = [at(20, 9), at(22, 8), at(22, 18)];

test('finds the first message of the day, or the next one after it', () => {
  assert.equal(firstFrom(list, startOfDate('2026-12-22')).id, '22-8');
  assert.equal(firstFrom(list, startOfDate('2026-12-21')).id, '22-8');
  assert.equal(firstFrom(list, startOfDate('2026-12-23')), null);
});

test('older pages are needed only while the oldest message is not before the day', () => {
  assert.equal(mayBeEarlier(list, startOfDate('2026-12-22')), false);
  assert.equal(mayBeEarlier(list, startOfDate('2026-12-20')), true);
});

// File: client/tests/bydate.test.mjs
// End of file