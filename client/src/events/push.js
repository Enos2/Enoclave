// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/push.js
// Purpose : Keeps this browser's push subscription tied to the logged-in user
//           (auto-registered by lib/registry.js). On every realtime (re)connect -
//           which happens right after logging in - it registers the browser's
//           existing subscription for the current user and session (actions/push.js
//           syncPush). Failures are ignored on purpose: push is a convenience and
//           the next connect tries again.
// =============================================================================
import { syncPush } from '../actions/push.js';

export default function register({ on }) {
  on('socket:connect', () => {
    syncPush().catch(() => {});
  });
}

// File: client/src/events/push.js
// End of file