// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/AddUser.jsx
// Purpose : The page behind a profile link, "#/u/<username>" (auto-registered by
//           lib/registry.js). It looks the username up with the normal search (a
//           person who hid from search is still found by their EXACT username) and,
//           when found, opens the chat with them - replacing the history entry so the
//           back button does not bounce back here. States: loading; "this is your own
//           link"; "no one has this username" (the person may have changed it - and an
//           old link may then belong to somebody else, which is why the page names
//           the username it found, so the user can see who they are about to talk to);
//           and a connection error. Somebody who is not logged in sees the login
//           screen first and arrives here afterwards. The link contains only a
//           username.
// =============================================================================
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';
import { describeError } from '../lib/describe.js';
import { useStore } from '../lib/store.js';

export const route = { path: '/u/:username' };

export default function AddUser({ username }) {
  const meName = useStore((s) => s.me?.username);
  const name = String(username).toLowerCase();
  const valid = /^[a-z0-9_]{3,24}$/.test(name);
  const own = valid && name === meName;
  const [state, setState] = useState({ phase: 'loading', error: '' });

  useEffect(() => {
    if (!valid || own) return undefined;
    let cancelled = false;
    api.users
      .search(name)
      .then(({ users }) => {
        if (cancelled) return;
        const hit = users.find((u) => u.username === name);
        if (hit) window.location.replace(`#/chat/${hit.id}`);
        else setState({ phase: 'missing', error: '' });
      })
      .catch((err) => {
        if (!cancelled) setState({ phase: 'error', error: describeError(err) });
      });
    return () => {
      cancelled = true;
    };
  }, [name, valid, own]);

  let body = <p className="muted">Looking for @{name}…</p>;
  if (!valid) body = <p className="error">This is not a valid profile link.</p>;
  else if (own) body = <p>This is your own profile link. Share it so other people can start a chat with you.</p>;
  else if (state.phase === 'missing') body = <p>No one has the username <strong>@{name}</strong>. They may have changed it; ask them for a new link.</p>;
  else if (state.phase === 'error') body = <p className="error" role="alert">{state.error}</p>;

  return (
    <section className="page">
      <PageHeader title="Add a person" />
      <div className="page-body">{body}</div>
    </section>
  );
}

// File: client/src/pages/AddUser.jsx
// End of file