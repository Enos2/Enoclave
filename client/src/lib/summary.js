// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/summary.js
// Purpose : Counts what is in a list of messages: how many, whose, and how many files and
//           voice notes.
// =============================================================================
import { decodePayload } from './payload.js';

export function summarize(messages) {
  const totals = { messages: messages.length, mine: 0, theirs: 0, files: 0, voice: 0 };
  for (const m of messages) {
    totals[m.mine ? 'mine' : 'theirs'] += 1;
    const kind = m.undecryptable ? null : decodePayload(m.text).kind;
    if (kind === 'file') totals.files += 1;
    if (kind === 'voice') totals.voice += 1;
  }
  return totals;
}

// File: client/src/lib/summary.js
// End of file