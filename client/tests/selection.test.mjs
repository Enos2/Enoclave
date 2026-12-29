// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/selection.test.mjs
// Purpose : Unit tests for lib/selection.js, lib/chance.js and lib/stamp.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { roll } from '../src/lib/chance.js';
import { transcript } from '../src/lib/selection.js';
import { timeStamp } from '../src/lib/stamp.js';

test('a transcript keeps chat order and leaves burn messages out', () => {
  const m = (id, text, burn) => ({ id, text, burn, createdAt: 0, mine: true });
  const out = transcript([m('1', 'one'), m('2', 'two', 10), m('3', 'three')], ['3', '2', '1'], () => 'Ann');
  assert.deepEqual(out.split('\n').map((l) => l.split('] ')[1]), ['Ann: one', 'Ann: three']);
});

test('dice stay in range and the time carries its zone', () => {
  for (let i = 0; i < 200; i += 1) assert.ok([1, 2, 3, 4, 5, 6].includes(roll(6)));
  assert.match(timeStamp(new Date(0), 'UTC'), /00:00 UTC/);
});

// File: client/tests/selection.test.mjs
// End of file
