// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/signout.js
// Purpose : Leaving the signed-in state, kept in its own small module so that
//           both the login logic (actions/session.js) and the realtime event
//           handlers (events/session.js) can use it without importing each
//           other. signOutLocal(notice) closes the realtime connection, drops the
//           key from memory (the saved copy in the keystore is kept, so the same
//           user can log in again and read their history), resets all state in
//           one update and shows the login screen with an optional message.
//           eraseLocalKeys removes EVERY saved key of every account from this
//           browser (used by "Log out and erase keys from this device").
// =============================================================================
import { forgetIdentity } from '../lib/keys.js';
import { kvClear } from '../lib/keystore.js';
import { disconnectSocket } from '../lib/socket.js';
import { resetState } from '../lib/store.js';

export function signOutLocal(notice = null) {
  disconnectSocket();
  forgetIdentity();
  resetState({ phase: 'signedOut', notice });
  if (window.location.hash) window.location.hash = '';
}

export async function eraseLocalKeys() {
  forgetIdentity();
  await kvClear();
}

// File: client/src/actions/signout.js
// End of file