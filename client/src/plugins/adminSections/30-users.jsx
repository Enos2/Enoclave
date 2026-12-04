// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/adminSections/30-users.jsx
// Purpose : The Admin console's Users tab. The administrator types the start of a
//           username (2-24 characters: lowercase letters, digits, underscore; the
//           search is sent 300 ms after typing stops) and sees up to 20 accounts
//           with their state - not suspended, suspended until a date, suspended
//           permanently (with the reason) - and how many reports are open against
//           them. For accounts that are not administrators the console offers
//           "Suspend" (components/SuspendForm.jsx) or, if suspended, "Lift
//           suspension". Administrators are marked and cannot be suspended (the
//           server refuses it too). After any action the list is refreshed.
// =============================================================================
import { useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import SuspendForm from '../../components/SuspendForm.jsx';
import { adminApi } from '../../lib/api-admin.js';
import { suspensionLabel } from '../../lib/adminutil.js';
import { describeError } from '../../lib/describe.js';

export const title = 'Users';

export default function Users() {
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const term = q.trim().toLowerCase();
    if (!/^[a-z0-9_]{2,24}$/.test(term)) {
      setUsers([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const r = await adminApi.users(term);
        if (!cancelled) {
          setUsers(r.users);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(describeError(err));
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, tick]);

  async function lift(user) {
    setError('');
    try {
      await adminApi.unsuspend(user.id);
      setTick((t) => t + 1);
    } catch (err) {
      setError(describeError(err));
    }
  }

  return (
    <Section title="Users">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Start of a username…" maxLength={24} autoComplete="off" aria-label="Search users" />
      {error && <p className="error" role="alert">{error}</p>}
      <ul className="report-list">
        {users.map((u) => (
          <li key={u.id} className="user-card">
            <div className="row between">
              <span>
                <strong>@{u.username}</strong>
                {u.isAdmin && <span className="status-chip">admin</span>}
                <span className="muted small block">
                  {suspensionLabel(u)}{u.suspensionReason ? ` (${u.suspensionReason})` : ''} · {u.openReports} open report{u.openReports === 1 ? '' : 's'}
                </span>
              </span>
              {!u.isAdmin && (
                <span className="row">
                  {u.suspended ? (
                    <button type="button" className="ghost" onClick={() => lift(u)}>Lift suspension</button>
                  ) : (
                    <button type="button" className="ghost danger-text" onClick={() => setOpen(open === u.id ? null : u.id)}>{open === u.id ? 'Cancel' : 'Suspend…'}</button>
                  )}
                </span>
              )}
            </div>
            {open === u.id && (
              <SuspendForm
                userId={u.id}
                username={u.username}
                onDone={() => {
                  setOpen(null);
                  setTick((t) => t + 1);
                }}
                onError={setError}
              />
            )}
          </li>
        ))}
      </ul>
      {q.trim().length >= 2 && users.length === 0 && !error && <p className="muted small">No accounts found.</p>}
    </Section>
  );
}

// File: client/src/plugins/adminSections/30-users.jsx
// End of file