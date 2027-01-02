// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/unsaved.test.mjs
// Purpose : Unit tests for lib/unsaved.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasUnsaved } from '../src/lib/unsaved.js';

const state = (drafts = {}, direct = {}, groups = {}) => ({
  drafts: { byChat: drafts },
  direct: { messages: direct },
  groups: { messages: groups },
});

test('a pasted file that is waiting counts', () => {
  assert.equal(hasUnsaved({ ...state(), pasted: { byChat: { 'direct:a': [{}] } } }), true);
  assert.equal(hasUnsaved({ ...state(), pasted: { byChat: { 'direct:a': [] } } }), false);
});

test('nothing to lose', () => {
  assert.equal(hasUnsaved(state({ 'direct:a': '  ' }, { a: [{ id: '1', status: 'sent' }] })), false);
  assert.equal(hasUnsaved(state({}, { a: [{ id: 'local:1', status: 'sent' }] })), false);
});

test('a draft, a sending message or a failed one counts', () => {
  assert.equal(hasUnsaved(state({ 'direct:a': 'hi' })), true);
  assert.equal(hasUnsaved(state({}, { a: [{ id: 'local:1', status: 'sending' }] })), true);
  assert.equal(hasUnsaved(state({}, {}, { g: [{ id: 'local:2', status: 'failed' }] })), true);
});

// File: client/tests/unsaved.test.mjs
// End of file
