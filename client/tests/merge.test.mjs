// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/merge.test.mjs
// Purpose : Unit tests for lib/merge.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepUnsent, prependOlder } from '../src/lib/merge.js';

const m = (id, iv = id) => ({ id, iv });

test('a reload keeps unsent messages and drops those the server has', () => {
  const previous = [m('1'), m('local:a', 'a'), m('local:b', 'b')];
  const result = keepUnsent(previous, [m('1'), m('2', 'a')]);
  assert.deepEqual(result.map((x) => x.id), ['1', '2', 'local:b']);
});

test('a first load is returned as it is', () => {
  const loaded = [m('1')];
  assert.equal(keepUnsent(undefined, loaded), loaded);
});

test('an older page goes in front without repeats', () => {
  assert.deepEqual(prependOlder([m('3'), m('4')], [m('1'), m('2'), m('3')]).map((x) => x.id), ['1', '2', '3', '4']);
});

// File: client/tests/merge.test.mjs
// End of file
