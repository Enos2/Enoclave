// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/00-account.jsx
// Purpose : The top of the sidebar: who is signed in, the connection state
//           ("online" or "connecting…") and a menu with two ways out. "Log out"
//           ends the session but keeps this browser's encryption key, so logging
//           in again restores the chat history. "Log out and erase keys" also
//           deletes every saved key from this browser (after a confirmation):
//           use it on shared computers - without the key the history on this
//           device can never be read again. More menu entries (settings,
//           security) are added by later features.
// =============================================================================
import { logout } from '../actions/session.js';
import Avatar from '../components/Avatar.jsx';
import { useStore } from '../lib/store.js';

export default function Account() {
  const me = useStore((s) => s.me);
  const connection = useStore((s) => s.connection);
  if (!me) return null;

  return (
    <header className="account">
      <Avatar name={me.username} />
      <div className="account-name">
        <strong>@{me.username}</strong>
        <span className={`status ${connection}`}>{connection === 'online' ? 'online' : 'connecting…'}</span>
      </div>
      <details className="menu">
        <summary aria-label="Menu">⋯</summary>
        <div className="menu-list">
          <button type="button" onClick={() => logout()}>
            Log out
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              if (window.confirm('Erase the encryption keys of ALL accounts from this browser? Your chat history here will be unreadable afterwards.')) {
                logout({ erase: true });
              }
            }}
          >
            Log out and erase keys
          </button>
        </div>
      </details>
    </header>
  );
}

// File: client/src/sidebar/00-account.jsx
// End of file