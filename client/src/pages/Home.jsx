// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Home.jsx
// Purpose : The page shown at "#/" when no chat is open (auto-registered by
//           lib/registry.js through its exported route). On small screens the
//           sidebar is shown instead, so this empty state matters on wide
//           screens only. It tells the user how to start a chat and reminds
//           them that messages are end-to-end encrypted.
// =============================================================================
export const route = { path: '/' };

export default function Home() {
  return (
    <div className="empty">
      <h2>Enoclave</h2>
      <p>Search for a username on the left to start an end-to-end encrypted chat.</p>
      <p className="muted small">Only you and the person you write to can read your messages.</p>
    </div>
  );
}

// File: client/src/pages/Home.jsx
// End of file