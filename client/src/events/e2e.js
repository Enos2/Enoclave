// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/e2e.js
// Purpose : A debugging window for the browser end-to-end tests (auto-registered
//           by lib/registry.js). It does NOTHING unless the page was opened by a
//           test that set window.__ENOCLAVE_E2E__ = true before the app started
//           (Playwright's init script does; no normal visitor has it). In that case
//           it exposes window.__enoclave = { getState, seen }: getState returns the
//           app's current state, and "seen" counts every realtime event name this
//           browser has received so far. When a test fails, the test report prints a
//           short summary of both, which turns "the other person's screen did not
//           update" into either "the event never arrived" or "it arrived but the
//           screen did not change". It only gives the page access to data the page
//           already holds.
// =============================================================================
import { connectSocket } from '../lib/socket.js';
import { getState } from '../lib/store.js';

export default function register({ on }) {
  if (typeof window === 'undefined' || window.__ENOCLAVE_E2E__ !== true) return;
  const seen = {};
  window.__enoclave = { getState, seen };
  let attached = false;
  on('socket:connect', () => {
    if (attached) return;
    attached = true;
    connectSocket().onAny((event) => {
      seen[event] = (seen[event] ?? 0) + 1;
    });
  });
}

// File: client/src/events/e2e.js
// End of file