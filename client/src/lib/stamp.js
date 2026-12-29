// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/stamp.js
// Purpose : The current date and time written with its time zone, so people in other places
//           can read it correctly.
// =============================================================================
export const timeStamp = (date = new Date(), timeZone) =>
  date.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short', timeZone });

// File: client/src/lib/stamp.js
// End of file
