// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/adminSections/40-audit.jsx
// Purpose : The Admin console's Audit trail tab: the last 100 moderation decisions,
//           newest first - who (the administrator), what (suspended, lifted a
//           suspension, closed a report as actioned, dismissed a report), about whom,
//           the reason or note, until when for a suspension, and when. The server
//           keeps this trail for one year and writes an entry for every decision, so
//           administrators are accountable too. Read-only.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { adminApi } from '../../lib/api-admin.js';
import { describeError } from '../../lib/describe.js';

export const title = 'Audit trail';

const LABELS = {
  suspend: 'Suspended',
  unsuspend: 'Lifted the suspension of',
  resolve: 'Closed a report as actioned about',
  dismiss: 'Dismissed a report about',
};

export default function Audit() {
  const [actions, setActions] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setActions((await adminApi.actions(100)).actions);
      setError('');
    } catch (err) {
      setError(describeError(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Section title="Audit trail">
      {error && <p className="error" role="alert">{error}</p>}
      {!actions && !error && <p className="muted">Loading…</p>}
      {actions?.length === 0 && <p className="muted">No moderation decisions yet.</p>}
      <ul className="events">
        {actions?.map((a) => (
          <li key={a.id}>
            <span>
              <strong>@{a.admin ?? 'a deleted admin'}</strong> {LABELS[a.action] ?? a.action} <strong>@{a.target.username ?? 'a deleted account'}</strong>
              {a.until ? ` until ${new Date(a.until).toLocaleString()}` : a.action === 'suspend' ? ' permanently' : ''}
              {a.reason ? ` · “${a.reason}”` : ''}
            </span>
            <span className="muted small">{new Date(a.createdAt).toLocaleString()}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="ghost" onClick={load}>Refresh</button>
    </Section>
  );
}

// File: client/src/plugins/adminSections/40-audit.jsx
// End of file