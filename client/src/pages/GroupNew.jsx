// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/GroupNew.jsx
// Purpose : The "New group" page at "#/groups/new". The user types a name (1-64
//           characters) and searches for people by username (same rules and
//           300 ms debounce as the sidebar search); picked people appear as chips
//           that can be removed; up to 49 others fit in one group (the server
//           limit is 50 members). Creating the group generates its encryption
//           key ON THIS DEVICE, wraps it for every member with their fresh public
//           key and sends only the wrapped copies (actions/groups.js
//           createGroup). The server refuses to add people who blocked you, who
//           restricted who may add them to groups, or who do not exist, with ONE
//           generic message so the reason is never revealed. On success the new
//           group opens.
// =============================================================================
import { useEffect, useState } from 'react';
import { createGroup } from '../actions/groups.js';
import Avatar from '../components/Avatar.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';

export const route = { path: '/groups/new' };

const MAX_OTHERS = 49;

export default function GroupNew() {
  const [name, setName] = useState('');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const term = q.trim().toLowerCase();
    if (!/^[a-z0-9_]{2,24}$/.test(term)) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { users } = await api.users.search(term);
        if (!cancelled) setResults(users);
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);

  function pick(user) {
    if (picked.length >= MAX_OTHERS || picked.some((p) => p.id === user.id)) return;
    setPicked([...picked, user]);
    setQ('');
    setResults([]);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    const title = name.trim();
    if (!title || title.length > 64) return setError('Give the group a name of 1-64 characters.');
    if (!picked.length) return setError('Add at least one person.');
    setBusy(true);
    try {
      navigate(`/group/${await createGroup(title, picked)}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
    return undefined;
  }

  const shown = results.filter((u) => !picked.some((p) => p.id === u.id));
  return (
    <section className="page">
      <PageHeader title="New group" />
      <form className="page-body" onSubmit={submit}>
        <label className="field">
          Group name
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={64} required disabled={busy} />
        </label>

        <label className="field">
          Add people
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a username…" maxLength={24} autoComplete="off" disabled={busy} />
        </label>
        {shown.length > 0 && (
          <ul className="people">
            {shown.map((u) => (
              <li key={u.id}>
                <button type="button" className="chat-item" onClick={() => pick(u)}>
                  <Avatar name={u.username} size={32} />
                  <span>@{u.username}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {picked.length > 0 && (
          <div className="picked">
            {picked.map((p) => (
              <button key={p.id} type="button" className="chip" onClick={() => setPicked(picked.filter((x) => x.id !== p.id))} title="Remove">
                @{p.username} ✕
              </button>
            ))}
          </div>
        )}

        <p className="muted small">
          The group key is created on this device and wrapped for each member; the server never sees it. People you add can read messages sent from now on.
        </p>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Creating…' : `Create group (${picked.length + 1} members)`}</button>
      </form>
    </section>
  );
}

// File: client/src/pages/GroupNew.jsx
// End of file