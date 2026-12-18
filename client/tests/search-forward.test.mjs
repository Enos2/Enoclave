// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/search-forward.test.mjs
// Purpose : Automated tests for lib/search.js and lib/forwardutil.js, run in Node:
//           npm test
//           SEARCH: queries under two characters find nothing; matching is
//           case-insensitive, newest first and limited; the text around a hit is
//           shortened with ellipses; a file is found by its label and NEVER by the
//           decryption key inside its raw payload; undecryptable and temporary
//           (unsent) messages are skipped; replies are found by their own text; line
//           breaks count as spaces. FORWARD: plain text and the words of a reply can be
//           forwarded; files, voice messages, empty and unsupported content cannot.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { toB64 } from '../src/lib/crypto.js';
import { forwardableText } from '../src/lib/forwardutil.js';
import { encodeAttachment, encodeReply } from '../src/lib/payload.js';
import { searchMessages } from '../src/lib/search.js';

const ID = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
const KEY = toB64(new Uint8Array(32).fill(7));
const IV = toB64(new Uint8Array(12).fill(9));
const msg = (id, at, text, extra = {}) => ({ id, createdAt: at, text, mine: false, ...extra });

test('search finds messages case-insensitively, newest first and bounded', () => {
  const list = [msg('a', 1000, 'Lunch at noon'), msg('b', 3000, 'no lunch today'), msg('c', 2000, 'dinner')];
  assert.deepEqual(searchMessages(list, 'LUNCH').map((r) => r.id), ['b', 'a']);
  assert.deepEqual(searchMessages(list, 'l'), []);
  assert.deepEqual(searchMessages(list, ' '), []);
  assert.deepEqual(searchMessages(list, 'zzz'), []);
  assert.equal(searchMessages(Array.from({ length: 50 }, (_, i) => msg(`m${i}`, i, 'hello there')), 'hello').length, 30);
  assert.equal(searchMessages(Array.from({ length: 50 }, (_, i) => msg(`m${i}`, i, 'hello there')), 'hello', { limit: 5 }).length, 5);
});

test('a hit comes with the text around it', () => {
  const long = `${'a'.repeat(100)} NEEDLE ${'b'.repeat(100)}`;
  const [r] = searchMessages([msg('x', 5, long)], 'needle', { nameOf: () => 'Bob' });
  assert.equal(r.who, 'Bob');
  assert.equal(r.hit, 'NEEDLE');
  assert.ok(r.before.startsWith('…') && r.after.endsWith('…'));
  assert.ok(r.before.length <= 42 && r.after.length <= 42);
  const [s] = searchMessages([msg('y', 5, 'short needle here')], 'needle');
  assert.deepEqual([s.before, s.hit, s.after], ['short ', 'needle', ' here']);
  assert.equal(searchMessages([msg('z', 1, 'one\n\ntwo\tthree')], 'one two')[0].hit, 'one two');
});

test('files are found by label, never by their key, and bad messages are skipped', () => {
  const file = encodeAttachment({ kind: 'file', id: ID, key: KEY, iv: IV, name: 'budget.pdf', mime: 'application/pdf', size: 1536 });
  const list = [
    msg('f', 1, file),
    msg('u', 2, '', { undecryptable: true }),
    msg('l', 3, 'budget draft', { id: 'local:abc' }),
    msg('r', 4, encodeReply({ text: 'the budget is fine', re: { id: ID, who: 'bob', preview: 'quoted words' } })),
  ];
  assert.deepEqual(searchMessages(list, 'budget').map((r) => r.id), ['r', 'f']);
  assert.deepEqual(searchMessages(list, KEY.slice(0, 12)), []);
  assert.deepEqual(searchMessages(list, 'quoted'), []);
});

test('only text can be forwarded', () => {
  assert.equal(forwardableText('hello'), 'hello');
  assert.equal(forwardableText(encodeReply({ text: 'my words', re: { id: ID, who: 'bob', preview: 'old' } })), 'my words');
  assert.equal(forwardableText(encodeAttachment({ kind: 'file', id: ID, key: KEY, iv: IV, name: 'a.txt', mime: 'text/plain', size: 3 })), null);
  assert.equal(forwardableText(encodeAttachment({ kind: 'voice', id: ID, key: KEY, iv: IV, mime: 'audio/webm', size: 10, dur: 3 })), null);
  for (const bad of ['', '   ', '\u0001{not json', '\u0001{"v":9}', null, undefined]) assert.equal(forwardableText(bad), null, String(bad));
});

// File: client/tests/search-forward.test.mjs
// End of file