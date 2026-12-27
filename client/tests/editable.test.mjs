// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/editable.test.mjs
// Purpose : Unit tests for lib/editable.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { editableText, withEditedText } from '../src/lib/editable.js';
import { decodePayload, encodeReply } from '../src/lib/payload.js';

const re = { id: '11111111-1111-4111-8111-111111111111', who: 'bob', preview: 'the question' };

test('a plain message is edited as it is', () => {
  assert.equal(editableText('hello'), 'hello');
  assert.equal(withEditedText('hello', ' hi '), 'hi');
});

test('editing a reply changes its text and keeps the quote', () => {
  const reply = encodeReply({ text: 'old', re });
  assert.equal(editableText(reply), 'old');
  assert.deepEqual(decodePayload(withEditedText(reply, 'new')), { kind: 'reply', text: 'new', re });
});

test('something unreadable cannot be edited', () => {
  assert.equal(editableText('\u0001not json'), null);
});

// File: client/tests/editable.test.mjs
// End of file
