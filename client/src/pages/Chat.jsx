// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Chat.jsx
// Purpose : The page for one 1-to-1 conversation at "#/chat/<peerId>"
//           (auto-registered by lib/registry.js through its exported route).
//           The shell passes the :peerId parameter as a prop; the page simply
//           hands it to <ChatView>. The shell gives the page a key based on the
//           path, so moving to another chat remounts the view cleanly (it loads
//           the new history and closes the old chat).
// =============================================================================
import ChatView from '../components/ChatView.jsx';

export const route = { path: '/chat/:peerId' };

export default function ChatPage({ peerId }) {
  return <ChatView peerId={peerId} />;
}

// File: client/src/pages/Chat.jsx
// End of file