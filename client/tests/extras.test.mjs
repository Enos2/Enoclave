// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/extras.test.mjs
// Purpose : Unit tests for lib/codeblocks.js, lib/shortcodes.js and lib/shared.js.
// =============================================================================
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitBlocks } from '../src/lib/codeblocks.js';
import { withEmoji } from '../src/lib/shortcodes.js';
import { sharedItems } from '../src/lib/shared.js';

test('fenced code is separated and an open fence stays text', () => {
  assert.deepEqual(splitBlocks('a\n```\nx *y*\n```b'), [{ code: false, text: 'a\n' }, { code: true, text: 'x *y*' }, { code: false, text: 'b' }]);
  assert.deepEqual(splitBlocks('```open'), [{ code: false, text: '```open' }]);
});

test('shortcodes become emoji, except in code and when unknown', () => {
  assert.equal(withEmoji(':fire: `:fire:` :nope: 10:30'), '🔥 `:fire:` :nope: 10:30');
});

test('links are listed newest first', () => {
  const list = sharedItems([{ id: '1', text: 'see https://a.example' }, { id: '2', text: 'and https://b.example' }]);
  assert.deepEqual(list.map((i) => i.id), ['2', '1']);
});

// File: client/tests/extras.test.mjs
// End of file
