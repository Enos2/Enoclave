// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/arrivals.test.mjs
// Purpose : Unit tests for lib/arrivals.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { noteArrival, noteRemoval, watchArrivals } from '../src/lib/arrivals.js';

const m = (id, createdAt) => ({ id, createdAt });
const ids = (list) => list.map((x) => x.id);

test('live messages join an older answer, in time order and without repeats', () => {
  const w = watchArrivals('direct:a');
  noteArrival('direct:a', m('3', 3));
  noteArrival('direct:a', m('2', 2));
  noteArrival('direct:b', m('9', 9));
  assert.deepEqual(ids(w.apply([m('1', 1), m('2', 2)])), ['1', '2', '3']);
  w.stop();
});

test('a message deleted during the load does not come back', () => {
  const w = watchArrivals('direct:a');
  noteRemoval('1');
  assert.deepEqual(ids(w.apply([m('1', 1), m('2', 2)])), ['2']);
  w.stop();
});

// File: client/tests/arrivals.test.mjs
// End of file
