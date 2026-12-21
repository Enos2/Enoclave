// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/seenby.test.mjs
// Purpose : Automated tests for lib/seenby.js, lib/titlebadge.js and lib/emoji.js,
//           run in Node:  npm test
//           SEEN BY: only members other than the reader whose read time is at or after
//           the message count (the boundary is inclusive), names are sorted, members
//           without a cursor never count, and the line reads "Seen by everyone" only
//           when all others are in the list, the names for up to three, otherwise two
//           names and "N others", and nothing for nobody. TITLE: muted (while running),
//           archived and zero or invalid counts are ignored in the total, an expired
//           mute counts again, direct and group counts add up, and the title reads
//           "Enoclave", "(3) Enoclave" and "(99+) Enoclave". EMOJI: the list has no
//           duplicates, no whitespace and a sensible size.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { EMOJI } from '../src/lib/emoji.js';
import { describeSeenBy, seenBy } from '../src/lib/seenby.js';
import { titleFor, unreadTotal } from '../src/lib/titlebadge.js';

const members = [
  { id: 'me', username: 'alice' },
  { id: 'b', username: 'bob' },
  { id: 'c', username: 'carol' },
  { id: 'd', username: 'dave' },
  { id: 'e', username: 'erin' },
];

test('only others who have read up to the message count', () => {
  const reads = { b: 1000, c: 999, d: 5000, me: 9999 };
  assert.deepEqual(seenBy({ createdAt: 1000, reads, members, meId: 'me' }), ['bob', 'dave']);
  assert.deepEqual(seenBy({ createdAt: 1001, reads, members, meId: 'me' }), ['dave']);
  assert.deepEqual(seenBy({ createdAt: 1, reads: {}, members, meId: 'me' }), []);
  assert.deepEqual(seenBy({ createdAt: 1, reads: { e: 5, b: 5, d: 5 }, members, meId: 'me' }), ['bob', 'dave', 'erin']);
});

test('the "seen by" line reads well', () => {
  assert.equal(describeSeenBy([], 4), '');
  assert.equal(describeSeenBy(['bob'], 4), 'Seen by bob');
  assert.equal(describeSeenBy(['bob', 'carol', 'dave'], 4), 'Seen by bob, carol, dave');
  assert.equal(describeSeenBy(['bob', 'carol', 'dave', 'erin'], 4), 'Seen by everyone');
  assert.equal(describeSeenBy(['bob', 'carol', 'dave', 'erin'], 6), 'Seen by bob, carol and 2 others');
  assert.equal(describeSeenBy(['bob'], 1), 'Seen by everyone');
  assert.equal(describeSeenBy(['bob'], 0), 'Seen by bob');
});

test('the tab title counts only chats that may ask for attention', () => {
  const NOW = 1_000_000;
  const prefs = {
    'direct:muted': { mutedUntil: NOW + 5000 },
    'direct:oldmute': { mutedUntil: NOW - 5000 },
    'group:archived': { archived: true },
  };
  const direct = { a: 2, muted: 5, oldmute: 1, zero: 0, bad: 'x' };
  const groups = { g: 3, archived: 7 };
  assert.equal(unreadTotal(direct, groups, prefs, NOW), 2 + 1 + 3);
  assert.equal(unreadTotal({}, {}, {}, NOW), 0);
  assert.equal(unreadTotal(undefined, undefined, undefined, NOW), 0);
  assert.equal(titleFor(0), 'Enoclave');
  assert.equal(titleFor(3), '(3) Enoclave');
  assert.equal(titleFor(99), '(99) Enoclave');
  assert.equal(titleFor(100), '(99+) Enoclave');
});

test('the emoji list is clean', () => {
  assert.ok(EMOJI.length >= 40 && EMOJI.length <= 120, `${EMOJI.length} emoji`);
  assert.equal(new Set(EMOJI).size, EMOJI.length);
  for (const e of EMOJI) {
    assert.ok(e.length > 0 && !/\s/.test(e) && !e.includes('\u0001'), JSON.stringify(e));
  }
  assert.ok(EMOJI.includes('👍'));
});

// File: client/tests/seenby.test.mjs
// End of file