// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/daylabel.js
// Purpose : Pure helper for the day dividers between messages, in the device's local time.
//           dayLabel returns "Today", "Yesterday" or the date (with the year only when it is
//           not the current one). sameDay says whether two moments share a calendar day.
// =============================================================================
const startOfDay = (t) => new Date(t).setHours(0, 0, 0, 0);

export const sameDay = (a, b) => startOfDay(a) === startOfDay(b);

export function dayLabel(time, now = Date.now()) {
  const days = Math.round((startOfDay(now) - startOfDay(time)) / 86_400_000); // round: a DST day is 23 or 25 hours
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const date = new Date(time);
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  if (date.getFullYear() !== new Date(now).getFullYear()) options.year = 'numeric';
  return date.toLocaleDateString('en-GB', options);
}

// File: client/src/lib/daylabel.js
// End of file
