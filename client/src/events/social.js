// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/social.js
// Purpose : Realtime events for requests, contacts and online status
//           (auto-registered by lib/registry.js). 'socket:connect' loads the
//           message requests and the contacts/blocks on every (re)connect.
//           'request:new' (a stranger's first message arrived) and
//           'request:updated' (the request was accepted or declined on another
//           device) reload the request list; after a decline the conversation
//           list is reloaded as well, because the server deleted those messages.
//           SAFETY NET: 'message:new' from somebody who has no conversation yet
//           (so a first message, including a scheduled one, which sends no
//           'request:new') reloads the requests shortly afterwards, so a message
//           request can never stay invisible because one signal was missed. The
//           request list is only asked for when the sender is new, so ordinary
//           chatting causes no extra traffic. 'presence:snapshot' (the online
//           status of everyone allowed to be seen, sent right after connecting) and
//           'presence:update' keep the green dots and the chat header status
//           current. Background loads ignore errors: the next event or reconnect
//           refreshes them.
// =============================================================================
import { loadConversations } from '../actions/direct.js';
import { loadContacts, loadRequests, setPresenceSnapshot, updatePresence } from '../actions/social.js';
import { getState } from '../lib/store.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});

export default function register({ on }) {
  on('socket:connect', () => {
    quiet(loadRequests());
    quiet(loadContacts());
  });
  on('request:new', () => quiet(loadRequests()));
  on('request:updated', () => {
    quiet(loadRequests());
    quiet(loadConversations());
  });
  on('message:new', (m) => {
    const me = getState().me?.id;
    if (!me || m.from === me) return;
    if (getState().direct.conversations.some((c) => c.id === m.from)) return;
    setTimeout(() => quiet(loadRequests()), 600);
  });
  on('presence:snapshot', ({ peers }) => setPresenceSnapshot(peers));
  on('presence:update', (update) => updatePresence(update));
}

// File: client/src/events/social.js
// End of file