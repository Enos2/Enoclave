// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/10-search.jsx
// Purpose : Find people by username. The text is checked against the same rule
//           the server enforces (2-24 characters: lowercase letters, digits,
//           underscore), the request is sent 300 ms after the user stops typing
//           (the server allows 30 searches a minute) and outdated answers are
//           ignored. People who hid themselves from search are found only by
//           their exact username. Clicking a result opens the chat. A message
//           under the box explains an empty result or an error.
// =============================================================================
import { useEffect, useState } from 'react';
import Avatar from '../components/Avatar.jsx';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

export default function Search() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const term = q.trim().toLowerCase();
    if (!/^[a-z0-9_]{2,24}$/.test(term)) {
      setResults([]);
      setMessage('');
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { users } = await api.users.search(term);
        if (cancelled) return;
        setResults(users);
        setMessage(users.length ? '' : 'No one found');
      } catch (err) {
        if (!cancelled) setMessage(err.message);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <div className="search">
      <input
        type="search"
        placeholder="Find a username…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        maxLength={24}
        autoComplete="off"
        aria-label="Find a username"
      />
      {message && <p className="muted small search-msg">{message}</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                className="chat-item"
                onClick={() => {
                  navigate(`/chat/${u.id}`);
                  setQ('');
                }}
              >
                <Avatar name={u.username} size={32} />
                <span>@{u.username}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// File: client/src/sidebar/10-search.jsx
// End of file