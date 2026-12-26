// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/sendkey.test.mjs
// Purpose : Unit tests for lib/sendkey.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSendKey } from '../src/lib/sendkey.js';

const enter = (extra = {}) => ({ key: 'Enter', ...extra });

test('when Enter sends, Shift+Enter does not', () => {
  assert.equal(isSendKey(enter(), true), true);
  assert.equal(isSendKey(enter({ shiftKey: true }), true), false);
});

test('when it is off, only Ctrl or Cmd with Enter sends', () => {
  assert.equal(isSendKey(enter(), false), false);
  assert.equal(isSendKey(enter({ ctrlKey: true }), false), true);
  assert.equal(isSendKey(enter({ metaKey: true }), false), true);
});

test('an input method that is still composing never sends', () => {
  assert.equal(isSendKey(enter({ nativeEvent: { isComposing: true } }), true), false);
});

// File: client/tests/sendkey.test.mjs
// End of file
