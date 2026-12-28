// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/bydate.js
// Purpose : Pure helper for "Go to date": the first message of the chosen day or later, in the
//           device's local time.
// =============================================================================
// "2026-12-27" (from a date input) -> the first moment of that local day
export const startOfDate = (value) => new Date(`${value}T00:00:00`).getTime();

export const firstFrom = (messages, time) => messages.find((m) => m.createdAt >= time) ?? null;

// True while older messages could still belong to the chosen day or later.
export const mayBeEarlier = (messages, time) => !messages.length || messages[0].createdAt >= time;

// File: client/src/lib/bydate.js
// End of file
