// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/events/toasts.js
// Purpose : Decides when a message deserves an in-app notice (auto-registered by
//           lib/registry.js). A notice appears only when ALL of these hold: the message
//           is from somebody else, this page is visible (when it is hidden the push
//           notification and the tab title do the job), that chat is not the one open
//           on screen, and the chat is not muted. It says "New message from @name" or
//           "New message in <group>" - never the text - and links to the chat. The
//           sender's name is read half a second later, because the app learns it while
//           it decrypts the message.
// =============================================================================
import { pushToast } from '../actions/toasts.js';
import { isMuted } from '../lib/chatprefs.js';
import { getState } from '../lib/store.js';

export default function register({ on }) {
  on('message:new', (m) => {
    const s = getState();
    if (!s.me || m.from === s.me.id || document.visibilityState !== 'visible') return;
    if (s.direct.active === m.from || isMuted(s.chatprefs.byKey[`direct:${m.from}`])) return;
    setTimeout(() => {
      const name = getState().direct.peers[m.from]?.username;
      pushToast(name ? `New message from @${name}` : 'New message', `#/chat/${m.from}`);
    }, 500);
  });

  on('group:message', (m) => {
    const s = getState();
    if (!s.me || m.from === s.me.id || document.visibilityState !== 'visible') return;
    if (s.groups.active === m.groupId || isMuted(s.chatprefs.byKey[`group:${m.groupId}`])) return;
    setTimeout(() => {
      const group = getState().groups.list.find((g) => g.id === m.groupId);
      pushToast(group ? `New message in ${group.name}` : 'New group message', `#/group/${m.groupId}`);
    }, 500);
  });
}

// File: client/src/events/toasts.js
// End of file