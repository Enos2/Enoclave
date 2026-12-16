// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/reply-export.test.mjs
// Purpose : Automated tests for replies (lib/payload.js) and chat export
//           (lib/exporttext.js), run in Node:  npm test
//           REPLIES: a reply survives encode and decode unchanged, is not plain
//           text (so it cannot be edited as such), its preview is its own text;
//           control characters and line breaks in the author and the quote are
//           cleaned; every malformed variant (empty or oversized text, a bad id, a
//           missing or non-object quote, oversized or non-string fields, wrong
//           types) becomes 'unknown'; and a file message still decodes.
//           EXPORT: a whole conversation produces exactly the documented text (header,
//           time order, UTC times, indented continuation lines, the quote of a reply,
//           the edited marker); a message that could not be decrypted is marked; a
//           file's decryption key never appears in the export, only its label; file
//           names are safe, dated and never empty.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { toB64 } from '../src/lib/crypto.js';
import { exportFilename, formatChatExport } from '../src/lib/exporttext.js';
import { decodePayload, encodeAttachment, encodeReply, isPlainText, previewOf } from '../src/lib/payload.js';

const ID = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';
const raw = (o) => `\u0001${JSON.stringify(o)}`;

test('a reply survives encoding and is not plain text', () => {
  const re = { id: ID, who: 'bob', preview: 'earlier text' };
  const encoded = encodeReply({ text: 'my answer', re });
  assert.equal(isPlainText(encoded), false);
  assert.deepEqual(decodePayload(encoded), { kind: 'reply', text: 'my answer', re });
  assert.equal(previewOf(encoded), 'my answer');
  assert.deepEqual(decodePayload(encodeReply({ text: 'two\nlines', re })).text, 'two\nlines');
});

test('control characters and line breaks in the quote are cleaned and bounded', () => {
  const encoded = encodeReply({ text: 'x', re: { id: ID, who: 'bo\nb', preview: `a\u0000b\n\n c${'z'.repeat(400)}` } });
  const p = decodePayload(encoded);
  assert.equal(p.kind, 'reply');
  assert.equal(p.re.who, 'bo b');
  assert.ok(!/[\u0000-\u001f]/.test(p.re.preview));
  assert.ok(p.re.preview.startsWith('a b c'));
  assert.ok(p.re.preview.length <= 140);
});

test('every malformed reply becomes unknown', () => {
  const good = { v: 1, t: 'reply', text: 'ok', re: { id: ID, who: 'bob', preview: 'p' } };
  assert.equal(decodePayload(raw(good)).kind, 'reply');
  const bad = [
    { ...good, text: '' },
    { ...good, text: 'x'.repeat(3001) },
    { ...good, text: 5 },
    { ...good, re: undefined },
    { ...good, re: [] },
    { ...good, re: 'bob' },
    { ...good, re: { ...good.re, id: 'nope' } },
    { ...good, re: { ...good.re, id: undefined } },
    { ...good, re: { ...good.re, who: 'w'.repeat(33) } },
    { ...good, re: { ...good.re, who: 7 } },
    { ...good, re: { ...good.re, preview: 'p'.repeat(201) } },
    { ...good, re: { ...good.re, preview: null } },
    { ...good, v: 2 },
  ];
  for (const b of bad) assert.equal(decodePayload(raw(b)).kind, 'unknown', JSON.stringify(b).slice(0, 120));
  const key = toB64(new Uint8Array(32).fill(7));
  const iv = toB64(new Uint8Array(12).fill(9));
  assert.equal(decodePayload(encodeAttachment({ kind: 'file', id: ID, key, iv, name: 'a.txt', mime: 'text/plain', size: 3 })).kind, 'file');
});

test('a conversation is exported as documented', () => {
  const messages = [
    { createdAt: Date.UTC(2026, 11, 12, 7, 3), mine: true, editedAt: Date.UTC(2026, 11, 12, 7, 4), text: encodeReply({ text: 'thanks', re: { id: ID, who: 'bob', preview: 'line one' } }) },
    { createdAt: Date.UTC(2026, 11, 12, 7, 1), mine: true, text: 'hello' },
    { createdAt: Date.UTC(2026, 11, 12, 7, 2), mine: false, text: 'line one\nline two' },
  ];
  const out = formatChatExport({
    title: 'bob',
    messages,
    nameOf: (m) => (m.mine ? 'alice' : 'bob'),
    exportedAt: new Date(Date.UTC(2026, 11, 12, 8, 0)),
  });
  assert.equal(
    out,
    [
      'Enoclave chat export: bob',
      'Exported: 2026-12-12 08:00 UTC',
      'Messages: 3 (the most recent ones loaded on screen; times are UTC)',
      '',
      '[2026-12-12 07:01] alice: hello',
      '[2026-12-12 07:02] bob: line one',
      '  line two',
      '[2026-12-12 07:03] alice: ↩ @bob "line one": thanks (edited)',
      '',
    ].join('\n')
  );
});

test('undecryptable messages are marked and attachment keys never leak', () => {
  const key = toB64(new Uint8Array(32).fill(7));
  const iv = toB64(new Uint8Array(12).fill(9));
  const file = encodeAttachment({ kind: 'file', id: ID, key, iv, name: 'secret.pdf', mime: 'application/pdf', size: 1536 });
  const out = formatChatExport({
    title: 'x',
    messages: [
      { createdAt: 1000, mine: false, text: '', undecryptable: true },
      { createdAt: 2000, mine: true, text: file },
    ],
    nameOf: () => 'someone',
  });
  assert.ok(out.includes('[could not be decrypted on this device]'));
  assert.ok(out.includes('📎 secret.pdf (1.5 KB)'));
  assert.ok(!out.includes(key) && !out.includes(iv) && !out.includes(ID));
});

test('export file names are safe, dated and never empty', () => {
  const day = new Date(Date.UTC(2026, 11, 12));
  assert.equal(exportFilename('Bob_Test!', day), 'enoclave-chat-bob_test-2026-12-12.txt');
  assert.equal(exportFilename('', day), 'enoclave-chat-chat-2026-12-12.txt');
  assert.equal(exportFilename('../../etc/passwd', day), 'enoclave-chat-etc-passwd-2026-12-12.txt');
  assert.ok(exportFilename('x'.repeat(100), day).length < 70);
  assert.match(exportFilename('Team ✓ chat', day), /^enoclave-chat-[a-z0-9_-]+-2026-12-12\.txt$/);
});

// File: client/tests/reply-export.test.mjs
// End of file