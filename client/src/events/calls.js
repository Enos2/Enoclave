// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/calls.js
// Purpose : Connects realtime call events to actions/calls.js (auto-registered
//           by lib/registry.js): 'call:incoming' (someone is calling: show the
//           ringing screen), 'call:answered' (the callee accepted: apply the
//           answer), 'call:ice' (a network candidate from the other side),
//           'call:ended' (declined, cancelled, hung up, timed out, dropped, or
//           answered on another device) and 'socket:disconnect' (the realtime
//           connection dropped, which also ends the call at the server). Errors in
//           the asynchronous handlers are ignored on purpose: a call that cannot
//           be set up ends itself with a message.
// =============================================================================
import { onAnswered, onEnded, onIncoming, onRemoteIce, onSocketLost } from '../actions/calls.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('call:incoming', (d) => quiet(onIncoming(d)));
  on('call:answered', (d) => quiet(onAnswered(d)));
  on('call:ice', (d) => quiet(onRemoteIce(d)));
  on('call:ended', (d) => onEnded(d));
  on('socket:disconnect', () => onSocketLost());
}

// File: client/src/events/calls.js
// End of file