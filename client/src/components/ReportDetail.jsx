// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ReportDetail.jsx
// Purpose : One report, in full, for an administrator. It shows the reason, the
//           status (and flag from the anti-brigading rule: five different people
//           reported the same person within a day), who reported whom, how many open
//           reports exist against the person, and the reporter's note. EVIDENCE is
//           split into two boxes on purpose: "Recorded by the server" - the sender,
//           send time and the ENCRYPTED message the server snapshotted when the
//           report was made (trustworthy attribution, unreadable content, with a Copy
//           button) - and "Written by the reporter (unverified)", which the server
//           cannot check. For an OPEN report the administrator can Dismiss or Mark
//           actioned (with an optional note; closing is final) or suspend the person
//           (which closes the report as actioned). If the person is already
//           suspended a Lift button appears. A closed report shows how it was
//           resolved. Errors from the server are shown in plain words.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../lib/api-admin.js';
import { shortCipher } from '../lib/adminutil.js';
import { describeError } from '../lib/describe.js';
import { cleanText, reasonLabel } from '../lib/reportutil.js';
import SuspendForm from './SuspendForm.jsx';

const when = (iso) => (iso ? new Date(iso).toLocaleString() : '');

export default function ReportDetail({ id, onBack, onChanged }) {
  const [r, setR] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setR((await adminApi.report(id)).report);
      setError('');
    } catch (err) {
      setError(describeError(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(fn) {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
      onChanged();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }

  const resolve = (status) => run(() => adminApi.resolve(id, status, cleanText(note, 300) || undefined));
  const lift = () => run(() => adminApi.unsuspend(r.reported.id));

  if (!r) {
    return (
      <div>
        <button type="button" className="link" onClick={onBack}>← All reports</button>
        {error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading…</p>}
      </div>
    );
  }

  const open = r.status === 'open';
  return (
    <article className="report-detail">
      <button type="button" className="link" onClick={onBack}>← All reports</button>
      <h3>
        {reasonLabel(r.reason)} <span className={`status-chip ${r.status}`}>{r.status}</span>
        {r.flagged && <span className="status-chip flagged" title="Five different people reported this person within a day">⚑ flagged</span>}
      </h3>
      <p className="muted small">
        {r.type.replace('_', ' ')} report · filed {when(r.createdAt)} · reported <strong>@{r.reported.username}</strong>
        {r.reported.suspended ? ' (currently suspended)' : ''} by @{r.reporter.username ?? 'a deleted account'} · {r.openAgainstReported} open report{r.openAgainstReported === 1 ? '' : 's'} against this person
      </p>
      {r.note && (
        <>
          <h4>Reporter's note</h4>
          <p className="text">{r.note}</p>
        </>
      )}

      <div className="evidence verified">
        <h4>Recorded by the server</h4>
        {r.evidence.ciphertext ? (
          <>
            <p className="muted small">
              Sent {when(r.evidence.messageSentAt)} by @{r.reported.username}. The server holds only the encrypted message and cannot read it.
            </p>
            <code className="cipher">{shortCipher(r.evidence.ciphertext, 64)}</code>
            <button type="button" className="link small" onClick={() => navigator.clipboard?.writeText(r.evidence.ciphertext)}>Copy the encrypted message</button>
          </>
        ) : (
          <p className="muted small">This report is about the person, not about one message, so there is no message evidence.</p>
        )}
      </div>
      <div className="evidence unverified">
        <h4>Written by the reporter (unverified)</h4>
        {r.evidence.reporterSuppliedText ? (
          <p className="text">{r.evidence.reporterSuppliedText}</p>
        ) : (
          <p className="muted small">The reporter did not include the text of the message.</p>
        )}
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {open ? (
        <div className="stack">
          <label className="field">
            Decision note (optional)
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} disabled={busy} />
          </label>
          <div className="row">
            <button type="button" className="ghost" onClick={() => resolve('dismissed')} disabled={busy}>Dismiss</button>
            <button type="button" onClick={() => resolve('actioned')} disabled={busy}>Mark actioned</button>
          </div>
          <p className="muted small">Closing a report is final.</p>
          {r.reported.id && !r.reported.suspended && (
            <SuspendForm
              userId={r.reported.id}
              username={r.reported.username}
              reportId={r.id}
              onDone={() => {
                load();
                onChanged();
              }}
              onError={setError}
            />
          )}
        </div>
      ) : (
        <p className="muted">
          Closed {when(r.resolvedAt)}{r.resolutionNote ? `: ${r.resolutionNote}` : ''}.
        </p>
      )}
      {r.reported.id && r.reported.suspended && (
        <button type="button" className="ghost" onClick={lift} disabled={busy}>Lift the suspension of @{r.reported.username}</button>
      )}
    </article>
  );
}

// File: client/src/components/ReportDetail.jsx
// End of file