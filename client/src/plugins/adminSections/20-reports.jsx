// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/adminSections/20-reports.jsx
// Purpose : The Admin console's Reports tab. A list of reports, newest first, that
//           can be filtered by status (open, actioned, dismissed, all) and shown
//           "flagged only" (the anti-brigading rule flags the reports against a
//           person when five different people report them within a day - nothing is
//           ever suspended automatically). Each row shows the reason, the type, who
//           was reported and by whom, how many open reports exist against that
//           person, the time and a flag. "Load more" fetches older ones (30 at a
//           time). Opening a row shows the full report (components/ReportDetail.jsx)
//           where the administrator decides. The list is reloaded after every
//           decision, whenever the administrator comes BACK to it from a report
//           (reports that arrived meanwhile must show up) and every 20 seconds while
//           it is on screen. Errors from the server are shown in plain words.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import ReportDetail from '../../components/ReportDetail.jsx';
import Section from '../../components/Section.jsx';
import { adminApi } from '../../lib/api-admin.js';
import { describeError } from '../../lib/describe.js';
import { reasonLabel } from '../../lib/reportutil.js';

export const title = 'Reports';

const FILTERS = [['open', 'Open'], ['actioned', 'Actioned'], ['dismissed', 'Dismissed'], ['all', 'All']];

export default function Reports() {
  const [status, setStatus] = useState('open');
  const [flagged, setFlagged] = useState(false);
  const [items, setItems] = useState(null);
  const [next, setNext] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (before) => {
      setBusy(true);
      setError('');
      try {
        const r = await adminApi.reports({ status: status === 'all' ? undefined : status, flagged: flagged || undefined, before, limit: 30 });
        setItems((current) => (before && current ? [...current, ...r.reports] : r.reports));
        setNext(r.nextBefore);
      } catch (err) {
        setError(describeError(err));
      } finally {
        setBusy(false);
      }
    },
    [status, flagged]
  );

  useEffect(() => {
    setSelected(null);
    setItems(null);
    load();
  }, [load]);

  useEffect(() => {
    if (selected) return undefined;
    const timer = setInterval(() => load(), 20_000);
    return () => clearInterval(timer);
  }, [selected, load]);

  if (selected) {
    return (
      <Section title="Report">
        <ReportDetail
          id={selected}
          onBack={() => {
            setSelected(null);
            load();
          }}
          onChanged={() => load()}
        />
      </Section>
    );
  }

  return (
    <Section title="Reports">
      <div className="row">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          {FILTERS.map(([v, label]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
        <label className="toggle inline">
          <input type="checkbox" checked={flagged} onChange={(e) => setFlagged(e.target.checked)} />
          <span>Flagged only</span>
        </label>
        <button type="button" className="ghost" onClick={() => load()} disabled={busy}>Refresh</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && <p className="muted">No reports match.</p>}
      <ul className="report-list">
        {items?.map((r) => (
          <li key={r.id}>
            <button type="button" className="report-row" onClick={() => setSelected(r.id)}>
              <span className="grow">
                <strong>{reasonLabel(r.reason)}</strong> · {r.type.replace('_', ' ')} · @{r.reported.username}
                <span className="muted small block">
                  by @{r.reporter.username ?? 'a deleted account'} · {new Date(r.createdAt).toLocaleString()} · {r.openAgainstReported} open against this person
                </span>
              </span>
              {r.flagged && <span className="status-chip flagged">⚑ flagged</span>}
              <span className={`status-chip ${r.status}`}>{r.status}</span>
            </button>
          </li>
        ))}
      </ul>
      {next && <button type="button" className="ghost" onClick={() => load(next)} disabled={busy}>Load more</button>}
    </Section>
  );
}

// File: client/src/plugins/adminSections/20-reports.jsx
// End of file