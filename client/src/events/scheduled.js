// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/scheduled.js
// Purpose : Realtime events for scheduled messages (auto-registered by
//           lib/registry.js). 'socket:connect' loads the pending list on every
//           (re)connect. 'scheduled:delivered' (a message was sent at its time)
//           reloads the list. 'scheduled:failed' (the server could not deliver:
//           the recipient blocked you, only accepts people they know, or the
//           request limit was reached) records the failure for the Scheduled page
//           and reloads the list. A message the recipient silently dropped (they
//           blocked you) produces no event at all - by design, you are not told.
// =============================================================================
import { loadScheduled, noteFailure } from '../actions/scheduled.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('socket:connect', () => quiet(loadScheduled()));
  on('scheduled:delivered', () => quiet(loadScheduled()));
  on('scheduled:failed', (f) => {
    noteFailure(f);
    quiet(loadScheduled());
  });
}

// File: client/src/events/scheduled.js
// End of file