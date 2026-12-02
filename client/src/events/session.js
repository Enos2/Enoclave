// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/session.js
// Purpose : Realtime events about the account itself (auto-registered by
//           lib/registry.js). 'socket:error' with "unauthorized" means the
//           session may have ended - but the same message appears when the
//           database is briefly unreachable, so it asks the server (GET
//           /auth/me) and only signs out on a real 401. 'account:suspended' (an
//           administrator suspended the account) signs out at once with an
//           explanation. 'profile:updated' (the username was changed on another
//           device) updates the name shown in the app. A "forbidden" handshake
//           error means the server rejected this page's origin, which is a
//           configuration problem, so it is shown as a notice in the console.
// =============================================================================
import { api } from '../lib/api.js';
import { setState } from '../lib/store.js';
import { signOutLocal } from '../actions/signout.js';

export default function register({ on }) {
  on('socket:error', async (message) => {
    if (message === 'forbidden') {
      console.error('[socket] the server refused this origin: CLIENT_ORIGIN in server/.env must be exactly this page address');
      return;
    }
    if (message !== 'unauthorized') return;
    try {
      await api.auth.me();
    } catch (err) {
      if (err.status === 401) signOutLocal('Your session ended. Please log in again.');
    }
  });

  on('account:suspended', () => signOutLocal('This account has been suspended.'));

  on('profile:updated', ({ username }) => {
    setState((s) => ({ me: s.me ? { ...s.me, username } : s.me }));
  });
}

// File: client/src/events/session.js
// End of file