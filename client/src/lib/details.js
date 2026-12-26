// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/details.js
// Purpose : Pure helper for "Message details": the label and value rows for one message, in
//           the device's local time.
// =============================================================================
const full = (t) => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium' });

export function detailRows(m) {
  const rows = [[m.mine ? 'Sent' : 'Sent to you', full(m.createdAt)]];
  if (m.editedAt) rows.push(['Edited', full(m.editedAt)]);
  if (m.expiresAt) rows.push(['Disappears', full(m.expiresAt)]);
  if (m.burn) rows.push(['Burn after reading', `${m.burn} seconds`]);
  return rows;
}

// File: client/src/lib/details.js
// End of file
