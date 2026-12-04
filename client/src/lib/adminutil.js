// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/adminutil.js
// Purpose : Small pure helpers for the Admin console, free of browser-only APIs
//           so they are tested in Node. DURATIONS lists the suspension lengths the
//           console offers (1 hour to 1 year, all inside the server's 60-second to
//           one-year range, plus Permanent); secondsFor(value) turns a choice into
//           seconds (null for permanent) and THROWS for an unknown value, so a typo
//           can never turn into a permanent ban by accident. formatUptime prints a
//           duration the way an operator reads it (45s, 7m, 5h 12m, 3d 4h).
//           shortCipher shows the start of a long encrypted message with its length,
//           because the console cannot - and must not - read it. suspensionLabel
//           describes an account's state in words (not suspended, suspended until a
//           date, suspended permanently); the date formatter can be replaced for
//           tests.
// =============================================================================
export const DURATIONS = [
  { value: '3600', label: '1 hour', seconds: 3600 },
  { value: '86400', label: '1 day', seconds: 86_400 },
  { value: '604800', label: '7 days', seconds: 604_800 },
  { value: '2592000', label: '30 days', seconds: 2_592_000 },
  { value: '31536000', label: '1 year', seconds: 31_536_000 },
  { value: 'permanent', label: 'Permanent', seconds: null },
];

export function secondsFor(value) {
  const found = DURATIONS.find((d) => d.value === value);
  if (!found) throw new Error('Unknown suspension length');
  return found.seconds;
}

export function formatUptime(total) {
  const s = Math.max(0, Math.floor(total));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86_400) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
  return `${Math.floor(s / 86_400)}d ${Math.floor((s % 86_400) / 3600)}h`;
}

export function shortCipher(text, keep = 48) {
  if (typeof text !== 'string' || !text) return '';
  return text.length <= keep ? `${text} (${text.length} characters)` : `${text.slice(0, keep)}… (${text.length} characters)`;
}

export function suspensionLabel(user, fmt = (iso) => new Date(iso).toLocaleString()) {
  if (!user.suspended) return 'Not suspended';
  return user.permanent || !user.suspendedUntil ? 'Suspended permanently' : `Suspended until ${fmt(user.suspendedUntil)}`;
}

// File: client/src/lib/adminutil.js
// End of file