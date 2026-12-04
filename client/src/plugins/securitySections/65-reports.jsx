// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/securitySections/65-reports.jsx
// Purpose : The "Reports I filed" group of the Security page: the user's own
//           reports (the latest 50) with the reason, what was reported (a person, a
//           message, a group message), when, and whether moderators have looked at
//           it (open, actioned, dismissed). It does not show any decision details or
//           anything about the other person, and the other person is never told about
//           a report. Reports are made from a message's ⋯ menu.
// =============================================================================
import { useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { api } from '../../lib/api.js';
import { describeError } from '../../lib/describe.js';
import { reasonLabel } from '../../lib/reportutil.js';

const WHAT = { user: 'a person', message: 'a message', group_message: 'a group message' };

export default function MyReports() {
  const [reports, setReports] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.reports
      .mine()
      .then((r) => setReports(r.reports))
      .catch((err) => setError(describeError(err)));
  }, []);

  return (
    <Section title="Reports I filed">
      {error && <p className="error" role="alert">{error}</p>}
      {!reports && !error && <p className="muted">Loading…</p>}
      {reports?.length === 0 && <p className="muted">You have not reported anything. Use a message's ⋯ menu to report a message or a person. They are never told.</p>}
      <ul className="events">
        {reports?.map((r) => (
          <li key={r.id}>
            <span>{reasonLabel(r.reason)} · {WHAT[r.type] ?? r.type}</span>
            <span className="muted small">{r.status} · {new Date(r.createdAt).toLocaleDateString()}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

// File: client/src/plugins/securitySections/65-reports.jsx
// End of file