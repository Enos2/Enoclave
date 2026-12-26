// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/restore.js
// Purpose : Pure helper: what the message box should hold after a send failed. The failed text
//           goes first, and anything typed since is kept under it.
// =============================================================================
export function restoreText(failed, current) {
  return current.trim() ? `${failed}\n${current}` : failed;
}

// File: client/src/lib/restore.js
// End of file
