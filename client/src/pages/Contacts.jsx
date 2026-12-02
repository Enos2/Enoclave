// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Contacts.jsx
// Purpose : The Contacts page at "#/contacts" (auto-registered by
//           lib/registry.js). Lists the people the user added as contacts (each
//           opens the chat; Remove deletes the contact) and the people they
//           blocked (Unblock). Contacts are added from a chat's ⋯ menu. A
//           contact is private to the user: the other person is not told. Blocked
//           people cannot message or call the user and are never told they are
//           blocked. Mutual contacts can see each other's online status.
// =============================================================================
import { useEffect, useState } from 'react';
import { loadContacts, removeContact, unblockUser } from '../actions/social.js';
import Avatar from '../components/Avatar.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useStore } from '../lib/store.js';

export const route = { path: '/contacts' };

export default function Contacts() {
  const contacts = useStore((s) => s.contacts.list);
  const blocks = useStore((s) => s.contacts.blocks);
  const loaded = useStore((s) => s.contacts.loaded);
  const [error, setError] = useState('');

  useEffect(() => {
    loadContacts().catch((err) => setError(err.message));
  }, []);

  const run = (fn) => async () => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="page">
      <PageHeader title="Contacts" />
      <div className="page-body">
        {error && <p className="error" role="alert">{error}</p>}
        {!loaded && !error && <p className="muted">Loading…</p>}

        <h3>Contacts ({contacts.length})</h3>
        {loaded && contacts.length === 0 && <p className="muted small">No contacts yet. Open a chat and choose “Add to contacts” in its ⋯ menu.</p>}
        <ul className="people">
          {contacts.map((c) => (
            <li key={c.id}>
              <a className="chat-item" href={`#/chat/${c.id}`}>
                <Avatar name={c.username} size={32} />
                <span className="grow">@{c.username}</span>
              </a>
              <button type="button" className="ghost" onClick={run(() => removeContact(c.id))}>Remove</button>
            </li>
          ))}
        </ul>

        <h3>Blocked ({blocks.length})</h3>
        {loaded && blocks.length === 0 && <p className="muted small">You have not blocked anyone.</p>}
        <ul className="people">
          {blocks.map((b) => (
            <li key={b.id}>
              <span className="chat-item">
                <Avatar name={b.username} size={32} />
                <span className="grow">@{b.username}</span>
              </span>
              <button type="button" className="ghost" onClick={run(() => unblockUser(b.id))}>Unblock</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// File: client/src/pages/Contacts.jsx
// End of file