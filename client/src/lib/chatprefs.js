// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/chatprefs.js
// Purpose : The pure rules behind per-chat options, free of browser-only APIs so
//           they are tested in Node. A chat's options live on the server (so they
//           follow the user) and are keyed here as "direct:<peerId>" or
//           "group:<groupId>" (prefKey). MUTE_CHOICES are the lengths the app
//           offers; the longest ("until I turn it back on") is 9 years because the
//           server accepts a mute from one second to ten years ahead; muteUntilIso
//           turns a choice into the ISO time the server wants and THROWS for an
//           unknown value, so a typo can never become a different mute.
//           TIMER_CHOICES are the default disappearing-message timers. normalizePrefs
//           turns the server's list (only chats with non-default options are
//           listed) into a map { pinned, archived, mutedUntil (milliseconds or null),
//           defaultTtlSeconds }, ignoring malformed entries; isMuted says whether a
//           mute is still running; splitChats divides a list of chats into the active
//           ones - pinned first, the server's order kept inside each part - and the
//           archived ones (an archived chat stays archived even if it is also pinned);
//           describeTtl names a timer in words ("1 hour", "24 hours", "2 days").
// =============================================================================
export const MUTE_CHOICES = [
  { value: '3600', label: '1 hour', seconds: 3600 },
  { value: '28800', label: '8 hours', seconds: 28_800 },
  { value: '604800', label: '1 week', seconds: 604_800 },
  { value: 'forever', label: 'Until I turn it back on', seconds: 9 * 365 * 86_400 },
];

export const TIMER_CHOICES = [
  { value: '', label: 'Off' },
  { value: '3600', label: '1 hour' },
  { value: '86400', label: '24 hours' },
  { value: '604800', label: '7 days' },
];

export const prefKey = (kind, id) => `${kind}:${id}`;

export function muteUntilIso(value, now = Date.now()) {
  const choice = MUTE_CHOICES.find((c) => c.value === value);
  if (!choice) throw new Error('Unknown mute length');
  return new Date(now + choice.seconds * 1000).toISOString();
}

export function normalizePrefs(list) {
  const out = {};
  for (const p of Array.isArray(list) ? list : []) {
    if (!p || (p.kind !== 'direct' && p.kind !== 'group') || typeof p.targetId !== 'string') continue;
    const muted = p.mutedUntil ? Date.parse(p.mutedUntil) : Number.NaN;
    out[prefKey(p.kind, p.targetId)] = {
      pinned: p.pinned === true,
      archived: p.archived === true,
      mutedUntil: Number.isFinite(muted) ? muted : null,
      defaultTtlSeconds: Number.isInteger(p.defaultTtlSeconds) ? p.defaultTtlSeconds : null,
    };
  }
  return out;
}

export const isMuted = (pref, now = Date.now()) => Boolean(pref?.mutedUntil && pref.mutedUntil > now);

export function splitChats(items, prefs, kind) {
  const pinned = [];
  const normal = [];
  const archived = [];
  for (const chat of items) {
    const pref = prefs[prefKey(kind, chat.id)];
    if (pref?.archived) archived.push(chat);
    else if (pref?.pinned) pinned.push(chat);
    else normal.push(chat);
  }
  return { active: [...pinned, ...normal], archived };
}

export function describeTtl(seconds) {
  const n = Number(seconds);
  if (n === 86_400) return '24 hours';
  const unit = (v, name) => `${v} ${name}${v === 1 ? '' : 's'}`;
  if (n % 86_400 === 0) return unit(n / 86_400, 'day');
  if (n % 3600 === 0) return unit(n / 3600, 'hour');
  if (n % 60 === 0) return unit(n / 60, 'minute');
  return unit(n, 'second');
}

// File: client/src/lib/chatprefs.js
// End of file