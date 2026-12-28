// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/hints.test.mjs
// Purpose : Unit tests for lib/cleanlinks.js and lib/sensitive.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanLinks } from '../src/lib/cleanlinks.js';
import { hasCardNumber } from '../src/lib/sensitive.js';

test('tracking parameters go, everything else stays', () => {
  assert.equal(cleanLinks('see https://a.example/p?id=1&utm_source=x&fbclid=y#top now'), 'see https://a.example/p?id=1#top now');
  assert.equal(cleanLinks('https://a.example/?utm_medium=m'), 'https://a.example/');
  assert.equal(cleanLinks('why? https://a.example/?q=a%20b'), 'why? https://a.example/?q=a%20b');
});

test('card numbers are noticed, other numbers are not', () => {
  assert.equal(hasCardNumber('pay with 4111 1111 1111 1111'), true);
  assert.equal(hasCardNumber('order 4111 1111 1111 1112'), false);
  assert.equal(hasCardNumber('call 0712 345 678'), false);
});

// File: client/tests/hints.test.mjs
// End of file