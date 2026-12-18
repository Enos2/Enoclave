// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/richtext.test.mjs
// Purpose : Automated tests for lib/richtext.js, run in Node:  npm test
//           THE INVARIANT: for every input the text of the tokens, joined, equals the
//           input exactly (nothing is lost, added or reordered), checked over many
//           awkward strings. LINKS: http and https addresses become links; trailing
//           punctuation and an unbalanced closing bracket are not part of the link
//           while a balanced pair in the address is kept; javascript:, data:, ftp:,
//           addresses with credentials and addresses over 2000 characters stay plain
//           text; look-alike (internationalised) hosts are flagged suspicious and
//           ordinary ones are not. MENTIONS: only names of the given members count,
//           case-insensitively; "me" marks the reader; names that are too short, glued
//           to letters (e-mail addresses) or unknown stay plain text; links and
//           mentions can sit in the same text.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { tokenize } from '../src/lib/richtext.js';

const kinds = (tokens) => tokens.map((t) => t.type);
const joined = (tokens) => tokens.map((t) => t.text).join('');

test('the tokens always add up to the original text', () => {
  const samples = [
    '',
    'plain',
    'see https://example.com/a.',
    '(https://example.com/a_(b))',
    'a https://x.example/1 b https://y.example/2, c',
    '@bob and @alice_1 and mail me@bob.example',
    'javascript:alert(1) https://u:p@evil.example/ data:text/html,hi',
    '😀 https://example.com 😀 @bob 😀',
    'line one\nhttps://example.com\nline @bob three',
    'https://',
    '@@bob @bob@bob',
  ];
  for (const s of samples) assert.equal(joined(tokenize(s, { names: ['bob', 'alice_1'] })), s, JSON.stringify(s));
});

test('http and https addresses become links without trailing punctuation', () => {
  const [a, b] = tokenize('see https://example.com/docs/page.');
  assert.deepEqual([a.type, a.text], ['text', 'see ']);
  assert.deepEqual([b.type, b.text, b.href], ['link', 'https://example.com/docs/page', 'https://example.com/docs/page']);

  const t = tokenize('(open https://example.com/x) now');
  assert.equal(t.find((x) => x.type === 'link').text, 'https://example.com/x');
  const wiki = tokenize('https://example.com/wiki/Thing_(film)!');
  assert.equal(wiki[0].text, 'https://example.com/wiki/Thing_(film)');
  assert.equal(tokenize('http://localhost:5173/#/chat/abc?x=1')[0].type, 'link');
});

test('dangerous or deceptive addresses are never linked', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,<b>x</b>', 'ftp://example.com/file', 'https://user:pw@evil.example/', 'https://user@evil.example/', `https://example.com/${'a'.repeat(2100)}`, 'https://']) {
    assert.ok(!kinds(tokenize(bad)).includes('link'), bad.slice(0, 40));
  }
});

test('look-alike hosts are flagged and ordinary hosts are not', () => {
  const idn = tokenize('https://exämple.com/login')[0];
  assert.equal(idn.type, 'link');
  assert.equal(idn.suspicious, true);
  assert.match(idn.href, /^https:\/\/xn--/);
  assert.equal(tokenize('https://example.com')[0].suspicious, false);
  assert.equal(tokenize('https://sub.example.co.ke/path')[0].suspicious, false);
});

test('only real members are mentioned', () => {
  const names = ['Bob', 'alice_1'];
  const t = tokenize('hi @bob and @ALICE_1, not @carol or @bo or me@bob.example', { names, me: 'bob' });
  const mentions = t.filter((x) => x.type === 'mention');
  assert.deepEqual(mentions.map((x) => [x.text, x.name, x.me]), [['@bob', 'bob', true], ['@ALICE_1', 'alice_1', false]]);
  assert.equal(tokenize('@bob', { names: ['bob'] })[0].type, 'mention');
  assert.ok(!kinds(tokenize('@bob', { names: [] })).includes('mention'));
  assert.ok(!kinds(tokenize('x@bob y_@bob', { names: ['bob'] })).includes('mention'));
});

test('links and mentions can share a message in order', () => {
  const t = tokenize('@bob read https://example.com/a, then @alice_1', { names: ['bob', 'alice_1'], me: 'alice_1' });
  assert.deepEqual(kinds(t), ['mention', 'text', 'link', 'text', 'mention']);
  assert.equal(t[4].me, true);
  assert.equal(t[3].text, ', then ');
});

// File: client/tests/richtext.test.mjs
// End of file