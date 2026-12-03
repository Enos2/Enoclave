// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/30-schedule.jsx
// Purpose : The 🕒 button of the message box (a composerTools plug-in), for DIRECT
//           chats only (the server supports scheduled messages between two
//           people). The user types the message first, then picks a date and time
//           between one minute and 29 days ahead; the text is encrypted NOW with
//           the recipient's current key and the server delivers it at that time,
//           even if this browser is closed (the server cannot read it). The
//           disappearing / burn option chosen in the message-type select starts
//           counting at delivery. A confirmation is shown after scheduling and the
//           message box is cleared; pending messages can be reviewed and cancelled
//           on the Scheduled page. If the recipient replaces their key before
//           delivery, the message arrives but cannot be read - the popover says so.
// =============================================================================
import { useState } from 'react';
import { scheduleMessage } from '../../actions/scheduled.js';
import { asPlainText } from '../../lib/payload.js';

const pad = (n) => String(n).padStart(2, '0');
const localInput = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function Schedule({ ctx, disabled, onError, text, clear, opts }) {
  const [open, setOpen] = useState(false);
  const [when, setWhen] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  if (ctx?.kind !== 'direct') return null;

  async function submit(e) {
    e.preventDefault();
    onError('');
    const body = asPlainText(text.trim());
    if (!body) {
      onError('Type your message first, then choose when it should be sent.');
      return;
    }
    const at = new Date(when).getTime();
    if (!Number.isFinite(at) || at < Date.now() + 60_000) {
      onError('Choose a time at least a minute from now.');
      return;
    }
    if (at > Date.now() + 29 * 86_400_000) {
      onError('The time can be at most 29 days ahead.');
      return;
    }
    setBusy(true);
    try {
      await scheduleMessage(ctx.id, body, at, opts);
      clear();
      setOpen(false);
      setWhen('');
      setNote(`Scheduled for ${new Date(at).toLocaleString()}`);
      setTimeout(() => setNote(''), 6000);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="tool-wrap">
      <button type="button" className="ghost tool" disabled={disabled} onClick={() => setOpen((v) => !v)} title="Schedule this message" aria-label="Schedule this message" aria-expanded={open}>
        🕒
      </button>
      {note && <span className="muted small tool-note">{note}</span>}
      {open && (
        <form className="tool-pop" onSubmit={submit}>
          <strong>Send this message later</strong>
          <input type="datetime-local" value={when} min={localInput(Date.now() + 60_000)} max={localInput(Date.now() + 29 * 86_400_000)} onChange={(e) => setWhen(e.target.value)} required />
          <p className="muted small">It is encrypted now and sent at that time, even if you are offline. If they replace their key before then, they will not be able to read it.</p>
          <div className="row">
            <button type="submit" disabled={busy || !when}>{busy ? 'Scheduling…' : 'Schedule'}</button>
            <button type="button" className="ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
        </form>
      )}
    </span>
  );
}

// File: client/src/plugins/composerTools/30-schedule.jsx
// End of file