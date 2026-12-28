// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/summary.test.mjs
// Purpose : Unit tests for lib/summary.js and the voice choice in lib/speech.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localVoice } from '../src/lib/speech.js';
import { summarize } from '../src/lib/summary.js';

test('counts whose messages there are', () => {
  const t = summarize([{ mine: true, text: 'a' }, { mine: false, text: 'b' }, { mine: false, undecryptable: true, text: '' }]);
  assert.deepEqual(t, { messages: 3, mine: 1, theirs: 2, files: 0, voice: 0 });
});

test('only on-device voices are chosen', () => {
  const online = { lang: 'en-GB', localService: false };
  const french = { lang: 'fr-FR', localService: true };
  assert.equal(localVoice([online]), null);
  assert.equal(localVoice([online, french], 'en'), french);
});

// File: client/tests/summary.test.mjs
// End of file