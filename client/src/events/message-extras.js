// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/message-extras.js
// Purpose : Realtime events for the per-message features (auto-registered by
//           lib/registry.js). 'reaction:update' ({ messageId, userId, reaction |
//           null }) updates the reaction chips on the other person's screen
//           live; 'starred:updated' (sent to the user's OWN devices) keeps stars
//           in sync; 'pin:update' ({ kind: 'direct' | 'group', ... }) reloads the
//           pins of the open chat through the reloader registered for that chat
//           kind, so a pin made by the other person shows at once; 'socket:connect'
//           loads the user's stars on every (re)connect. Errors in these
//           background loads are ignored on purpose: the next event or reconnect
//           refreshes them.
// =============================================================================
import { applyReaction, applyStar, loadStars, pinReloaders } from '../actions/message-extras.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('socket:connect', () => quiet(loadStars()));
  on('reaction:update', ({ messageId, userId, reaction }) => applyReaction(messageId, userId, reaction));
  on('starred:updated', ({ messageId, starred }) => applyStar(messageId, starred));
  on('pin:update', ({ kind }) => quiet(pinReloaders[kind]?.()));
}

// File: client/src/events/message-extras.js
// End of file