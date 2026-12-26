// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/sendkey.js
// Purpose : The "Enter sends" choice of this device (on by default), kept in the browser's
//           storage, and the rule for which key press sends a message.
// =============================================================================
const KEY = 'enoclave.enterSends';

export function enterSends() {
  try {
    return localStorage.getItem(KEY) !== 'no';
  } catch {
    return true;
  }
}

export function setEnterSends(on) {
  try {
    localStorage.setItem(KEY, on ? 'yes' : 'no');
  } catch {
    // storage is blocked: the default stays
  }
}

// With "Enter sends" off, Ctrl+Enter or Cmd+Enter still sends.
export function isSendKey(e, sends = enterSends()) {
  if (e.key !== 'Enter' || e.isComposing || e.nativeEvent?.isComposing) return false;
  if (e.ctrlKey || e.metaKey) return true;
  return sends && !e.shiftKey;
}

// File: client/src/lib/sendkey.js
// End of file
