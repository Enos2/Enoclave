// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/direct.js
// Purpose : Connects realtime events to the 1-to-1 chat logic in
//           actions/direct.js (auto-registered by lib/registry.js):
//           message:new (a message arrived or my own was stored), message:edited,
//           message:deleted (unsent), chat:cleared, message:delivered (delivery
//           tick), receipt:read (the peer read up to a time), message:burning
//           (a burn-after-read timer started) and typing:update. It also tracks
//           the connection: 'socket:connect' marks the app online and, on a
//           RECONNECT (not the first connection), reloads the conversation list
//           and the open chat to catch up on anything missed while offline;
//           'socket:disconnect' marks it offline. Errors in async handlers are
//           logged, never thrown into the socket layer.
// =============================================================================
import { getState, setState } from '../lib/store.js';
import {
  clearLocal,
  receiveEdit,
  receiveMessage,
  removeMessage,
  resync,
  setBurning,
  setCursor,
  setDelivered,
  setTyping,
} from '../actions/direct.js';

const logged = (promise) => promise.catch((err) => console.error('[events/direct]', err));

export default function register({ on }) {
  let connectedBefore = false;

  on('socket:connect', () => {
    setState({ connection: 'online' });
    if (connectedBefore) logged(resync());
    connectedBefore = true;
  });
  on('socket:disconnect', () => setState({ connection: 'offline' }));

  on('message:new', (m) => logged(receiveMessage(m)));
  on('message:edited', (m) => logged(receiveEdit(m)));
  on('message:deleted', ({ id }) => removeMessage(id));
  on('chat:cleared', ({ a, b }) => {
    const me = getState().me?.id;
    clearLocal(a === me ? b : a);
  });
  on('message:delivered', ({ id }) => setDelivered(id));
  on('receipt:read', ({ by, readAt }) => setCursor(by, Date.parse(readAt)));
  on('message:burning', ({ id, expiresAt }) => setBurning(id, expiresAt));
  on('typing:update', ({ from, groupId, typing }) => {
    if (!groupId) setTyping(from, typing);
  });
}

// File: client/src/events/direct.js
// End of file