// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushHook.js
// Purpose : Lets push notifications observe the realtime layer WITHOUT editing
//           any chat code. Every Socket.IO emit to a room ends in
//           adapter.broadcast(packet, opts); installPushHook wraps that one
//           method on the given adapter. For each event it asks the planner
//           (utils/pushPlanner.js) whether anyone should be notified and, if so,
//           hands the plan to onPlan on the next tick - AFTER delivery is
//           already underway, so a slow or failing push can never delay or break
//           a message. The wrapper always calls the ORIGINAL broadcast and
//           returns its result; any error while planning goes to onError and is
//           swallowed. It returns a function that removes the hook, or null when
//           the adapter has no broadcast method (the caller then reports push as
//           unavailable). Assumption: the in-memory adapter of a single server
//           process (the same assumption as presence and calls).
// =============================================================================
import { planPushes } from './pushPlanner.js';

export function installPushHook(adapter, { isOnline, onPlan, onError = () => {} }) {
  if (typeof adapter?.broadcast !== 'function') return null;
  const original = adapter.broadcast;

  adapter.broadcast = function patchedBroadcast(packet, opts) {
    try {
      const data = packet?.data;
      if (Array.isArray(data) && typeof data[0] === 'string') {
        const items = planPushes(data[0], data[1], opts?.rooms, isOnline);
        if (items.length) {
          Promise.resolve()
            .then(() => onPlan(items))
            .catch(onError);
        }
      }
    } catch (err) {
      onError(err);
    }
    return original.call(this, packet, opts);
  };

  return () => {
    adapter.broadcast = original;
  };
}

// File: server/src/utils/pushHook.js
// End of file