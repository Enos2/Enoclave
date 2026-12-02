// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Join.jsx
// Purpose : The page behind an invite link, "#/join/<token>". The token lives in
//           the URL FRAGMENT, which browsers never send to any server, so it does
//           not appear in access logs. The page asks the server what the link
//           leads to (group name and size) - an invalid, expired, used-up or
//           revoked link all give the SAME "not valid" answer, so nothing can be
//           probed - and offers "Ask to join". Redeeming does NOT add the person:
//           it creates a request that a group ADMIN must approve (the admin's
//           device wraps the group key for them). If the user is already a member
//           the page links to the group. A person whose privacy setting is "nobody
//           can add me" can still join this way, because asking is consent.
//           Anyone who is not logged in sees the login screen first and returns
//           here afterwards.
// =============================================================================
import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';

export const route = { path: '/join/:token' };

export default function Join({ token }) {
  const [info, setInfo] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | invalid | sent | member
  const [groupId, setGroupId] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.invites
      .preview(token)
      .then((r) => {
        if (cancelled) return;
        setInfo(r.group);
        setState(r.alreadyMember ? 'member' : 'ready');
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 404) setState('invalid');
        else {
          setError(err.message);
          setState('invalid');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function ask() {
    setBusy(true);
    setError('');
    try {
      const r = await api.invites.redeem(token);
      setGroupId(r.groupId);
      setState(r.status === 'member' ? 'member' : 'sent');
    } catch (err) {
      setError(err.status === 404 ? 'This invite is no longer valid.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page">
      <PageHeader title="Join a group" />
      <div className="page-body">
        {state === 'loading' && <p className="muted">Checking the invite…</p>}
        {state === 'invalid' && <p className="error">{error || 'This invite is not valid. It may have expired, been used up or been revoked.'}</p>}
        {state === 'ready' && info && (
          <>
            <h3>{info.name}</h3>
            <p className="muted">{info.memberCount} member{info.memberCount === 1 ? '' : 's'}. An admin has to approve your request before you can read messages.</p>
            {error && <p className="error" role="alert">{error}</p>}
            <button type="button" onClick={ask} disabled={busy}>{busy ? 'Sending…' : 'Ask to join'}</button>
          </>
        )}
        {state === 'sent' && <p className="ok-note">✓ Request sent. You will see the group in your list as soon as an admin approves it.</p>}
        {state === 'member' && (
          <p>
            You are already in this group. <a href={groupId ? `#/group/${groupId}` : '#/'}>Open your chats</a>.
          </p>
        )}
      </div>
    </section>
  );
}

// File: client/src/pages/Join.jsx
// End of file