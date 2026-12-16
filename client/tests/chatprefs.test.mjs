// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/chatprefs.test.mjs
// Purpose : Automated tests for lib/chatprefs.js, run in Node:  npm test
//           Every mute length lies inside the server's range (one second to ten
//           years ahead), produces the ISO time format the server validates and an
//           unknown choice THROWS; the timer choices are empty or inside the
//           server's 5 second to 7 day range; the server's list is normalised
//           (times to milliseconds, booleans strict, malformed entries ignored);
//           isMuted respects the end time; splitChats puts pinned chats first
//           without reordering the rest, moves archived chats out (even pinned
//           ones) and never loses or duplicates a chat; describeTtl reads well.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { MUTE_CHOICES, TIMER_CHOICES, describeTtl, isMuted, muteUntilIso, normalizePrefs, prefKey, splitChats } from '../src/lib/chatprefs.js';

const NOW = Date.UTC(2026, 11, 12, 7, 0, 0);

test('mute lengths stay inside the server range and typos throw', () => {
  for (const c of MUTE_CHOICES) {
    const iso = muteUntilIso(c.value, NOW);
    const ahead = Date.parse(iso) - NOW;
    assert.ok(ahead >= 1000 && ahead <= 10 * 365 * 86_400_000, c.label);
    assert.match(iso, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  }
  assert.equal(Date.parse(muteUntilIso('3600', NOW)) - NOW, 3_600_000);
  for (const bad of ['', 'forever ', '99', undefined, null]) assert.throws(() => muteUntilIso(bad, NOW), Error, String(bad));
});

test('timer choices are valid for the server', () => {
  for (const c of TIMER_CHOICES) {
    if (c.value === '') continue;
    const seconds = Number(c.value);
    assert.ok(Number.isInteger(seconds) && seconds >= 5 && seconds <= 604_800, c.label);
  }
  assert.equal(TIMER_CHOICES[0].value, '');
});

test('the server list is normalised safely', () => {
  const map = normalizePrefs([
    { kind: 'direct', targetId: 'p1', pinned: true, archived: false, mutedUntil: '2026-12-12T08:00:00.000Z', defaultTtlSeconds: 3600 },
    { kind: 'group', targetId: 'g1', pinned: 'yes', archived: true, mutedUntil: null, defaultTtlSeconds: null },
    { kind: 'other', targetId: 'x' },
    { kind: 'direct' },
    null,
    { kind: 'direct', targetId: 'p2', mutedUntil: 'not a date', defaultTtlSeconds: 1.5 },
  ]);
  assert.deepEqual(Object.keys(map).sort(), ['direct:p1', 'direct:p2', 'group:g1']);
  assert.deepEqual(map['direct:p1'], { pinned: true, archived: false, mutedUntil: Date.UTC(2026, 11, 12, 8), defaultTtlSeconds: 3600 });
  assert.deepEqual(map['group:g1'], { pinned: false, archived: true, mutedUntil: null, defaultTtlSeconds: null });
  assert.deepEqual(map['direct:p2'], { pinned: false, archived: false, mutedUntil: null, defaultTtlSeconds: null });
  assert.deepEqual(normalizePrefs(undefined), {});
  assert.equal(prefKey('group', 'g9'), 'group:g9');
});

test('muting respects the end time', () => {
  assert.equal(isMuted({ mutedUntil: NOW + 1 }, NOW), true);
  assert.equal(isMuted({ mutedUntil: NOW }, NOW), false);
  assert.equal(isMuted({ mutedUntil: NOW - 5000 }, NOW), false);
  assert.equal(isMuted({ mutedUntil: null }, NOW), false);
  assert.equal(isMuted(undefined, NOW), false);
});

test('chats are split into pinned-first active chats and archived ones', () => {
  const chats = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, username: id }));
  const prefs = {
    'direct:b': { pinned: true },
    'direct:d': { pinned: true },
    'direct:c': { archived: true },
    'direct:e': { archived: true, pinned: true },
    'group:a': { archived: true },
  };
  const { active, archived } = splitChats(chats, prefs, 'direct');
  assert.deepEqual(active.map((c) => c.id), ['b', 'd', 'a']);
  assert.deepEqual(archived.map((c) => c.id), ['c', 'e']);
  assert.equal(active.length + archived.length, chats.length);
  assert.deepEqual(splitChats(chats, {}, 'direct').active.map((c) => c.id), ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(splitChats([], prefs, 'direct'), { active: [], archived: [] });
});

test('timers are described in words', () => {
  const expected = [[5, '5 seconds'], [1, '1 second'], [60, '1 minute'], [120, '2 minutes'], [5400, '90 minutes'], [3600, '1 hour'], [7200, '2 hours'], [86_400, '24 hours'], [172_800, '2 days'], [604_800, '7 days']];
  for (const [seconds, text] of expected) assert.equal(describeTtl(seconds), text, String(seconds));
});

// File: client/tests/chatprefs.test.mjs
// End of file