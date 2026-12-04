// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/admin.js
// Purpose : Keeps the "am I an administrator" flag of the logged-in user correct
//           (auto-registered by lib/registry.js). The login response does not carry
//           it - only GET /auth/me does - so after every realtime (re)connect, which
//           follows right after logging in, this asks the server and updates the
//           user in the app, which shows or hides the Admin menu entry. The flag is
//           only used to show or hide links; every admin API answers 404 to everyone
//           else. Failures are ignored on purpose: the next connect asks again.
// =============================================================================
import { api } from '../lib/api.js';
import { setState } from '../lib/store.js';

export default function register({ on }) {
  on('socket:connect', () => {
    api.auth
      .me()
      .then(({ user }) =>
        setState((s) => (s.me && s.me.isAdmin !== Boolean(user.isAdmin) ? { me: { ...s.me, isAdmin: Boolean(user.isAdmin) } } : {}))
      )
      .catch(() => {});
  });
}

// File: client/src/events/admin.js
// End of file