// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/seenby.js
// Purpose : "Seen by" for group messages, pure and tested in Node. The server keeps
//           ONE "read up to" time per member and group (a read cursor, set to the
//           time of the last message that member read), and only reports the cursors
//           of members who have read receipts on, and only to people who have them on
//           too. seenBy({ createdAt, reads, members, meId }) returns the usernames,
//           sorted, of the members other than the reader whose cursor is at or after
//           the message's time - so they have read it and everything before it.
//           describeSeenBy(names, others) turns that into a line: nothing for an empty
//           list, "Seen by everyone" when every other member (others = how many there
//           are) has read it, the names when there are up to three, otherwise two names
//           and "and N others". Members with receipts off never appear, so "everyone"
//           can only be said when all others actually show up.
// =============================================================================
export function seenBy({ createdAt, reads, members, meId }) {
  return members
    .filter((m) => m.id !== meId && (reads[m.id] ?? 0) >= createdAt)
    .map((m) => m.username)
    .sort((a, b) => a.localeCompare(b));
}

export function describeSeenBy(names, others) {
  if (!names.length) return '';
  if (others > 0 && names.length >= others) return 'Seen by everyone';
  if (names.length <= 3) return `Seen by ${names.join(', ')}`;
  return `Seen by ${names.slice(0, 2).join(', ')} and ${names.length - 2} others`;
}

// File: client/src/lib/seenby.js
// End of file