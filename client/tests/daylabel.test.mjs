// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/daylabel.test.mjs
// Purpose : Unit tests for lib/daylabel.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayLabel, sameDay } from '../src/lib/daylabel.js';

const at = (...parts) => new Date(...parts).getTime();
const now = at(2026, 11, 25, 9, 0);

test('today and yesterday go by the calendar, not by 24 hours', () => {
  assert.equal(dayLabel(at(2026, 11, 25, 0, 1), now), 'Today');
  assert.equal(dayLabel(at(2026, 11, 24, 23, 59), now), 'Yesterday');
});

test('older dates show the year only when it differs', () => {
  assert.doesNotMatch(dayLabel(at(2026, 11, 1), now), /2026/);
  assert.match(dayLabel(at(2025, 11, 1), now), /2025/);
});

test('sameDay splits at midnight', () => {
  assert.equal(sameDay(at(2026, 0, 1, 23, 59), at(2026, 0, 2, 0, 0)), false);
});

// File: client/tests/daylabel.test.mjs
// End of file
