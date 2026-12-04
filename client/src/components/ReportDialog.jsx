// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/ReportDialog.jsx
// Purpose : The dialog for reporting a message or a person. The user picks a
//           reason, may add a note (up to 1000 characters) and - for a message - may
//           tick "include the text of this message" (OFF by default; moderators
//           otherwise see only what the server recorded: sender, time and the
//           encrypted message, which they cannot read). The dialog says plainly that
//           the other person is not told. It is a real modal: role=dialog with a
//           title, focus moves into it, Tab stays inside, Escape or a click on the
//           backdrop closes it, and focus goes back to where it came from. After
//           sending it shows a confirmation; failures (already reported, too many,
//           paused) are shown in the dialog. State comes from actions/reporting.js.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { closeReport, submitReport } from '../actions/reporting.js';
import { REASONS, reasonLabel } from '../lib/reportutil.js';
import { useStore } from '../lib/store.js';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export default function ReportDialog() {
  const { target, busy, error, done } = useStore((s) => s.report);
  const [reason, setReason] = useState('harassment');
  const [note, setNote] = useState('');
  const [includeText, setIncludeText] = useState(false);
  const boxRef = useRef(null);
  const firstRef = useRef(null);
  const opener = useRef(document.activeElement);

  useEffect(() => {
    firstRef.current?.focus();
    const returnTo = opener.current;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeReport();
        return;
      }
      if (e.key !== 'Tab' || !boxRef.current) return;
      const items = [...boxRef.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnTo?.focus?.();
    };
  }, []);

  if (!target) return null;
  const isMessage = target.scope === 'message';
  const title = isMessage ? `Report a message from @${target.username}` : `Report @${target.username}`;

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeReport()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="report-title" ref={boxRef}>
        <h2 id="report-title">{title}</h2>
        {done ? (
          <>
            <p className="ok-note" role="status">✓ Report sent. Moderators will review it. The person is not told.</p>
            <button type="button" ref={firstRef} onClick={closeReport}>Close</button>
          </>
        ) : (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              submitReport({ reason, note, includeText });
            }}
          >
            <label className="field">
              Reason
              <select ref={firstRef} value={reason} onChange={(e) => setReason(e.target.value)} disabled={busy}>
                {REASONS.map((r) => (
                  <option key={r} value={r}>{reasonLabel(r)}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Note for the moderators (optional)
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} disabled={busy} />
            </label>
            {isMessage && target.text && (
              <label className="toggle">
                <input type="checkbox" checked={includeText} onChange={(e) => setIncludeText(e.target.checked)} disabled={busy} />
                <span>
                  Include the text of this message
                  <span className="muted small block">Off by default. Otherwise moderators see only the encrypted message the server holds, which they cannot read.</span>
                </span>
              </label>
            )}
            <p className="muted small">The person is not told that you reported them.</p>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
              <button type="button" className="ghost" onClick={closeReport} disabled={busy}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// File: client/src/components/ReportDialog.jsx
// End of file