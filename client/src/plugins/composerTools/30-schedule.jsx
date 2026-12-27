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
//           IMPORTANT: this popover lives INSIDE the message box's <form>, and HTML
//           does not allow a form inside a form (browsers then submit the OUTER form
//           natively and reload the page, losing the draft). So the popover is a
//           plain group with button handlers, and Enter inside its field schedules
//           instead of triggering the message box's own submit.
// =============================================================================
import { useState } from 'react';
import { clearReply } from '../../actions/reply.js';
import { scheduleMessage } from '../../actions/scheduled.js';
import { asPlainText, encodeReply } from '../../lib/payload.js';
import { getState } from '../../lib/store.js';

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

  async function submit() {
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
      const chatKey = `${ctx.kind}:${ctx.id}`;
      const reply = getState().reply.byChat[chatKey]; // a reply stays a reply when sent later
      await scheduleMessage(ctx.id, reply ? encodeReply({ text: body, re: reply }) : body, at, opts);
      if (reply) clearReply(chatKey);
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

  const onEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  return (
    <span className="tool-wrap">
      <button type="button" className="ghost tool" disabled={disabled} onClick={() => setOpen((v) => !v)} title="Schedule this message" aria-label="Schedule this message" aria-expanded={open}>
        🕒
      </button>
      {note && <span className="muted small tool-note">{note}</span>}
      {open && (
        <div className="tool-pop" role="group" aria-label="Schedule this message">
          <strong>Send this message later</strong>
          <input
            type="datetime-local"
            value={when}
            min={localInput(Date.now() + 60_000)}
            max={localInput(Date.now() + 29 * 86_400_000)}
            onChange={(e) => setWhen(e.target.value)}
            onKeyDown={onEnter}
            aria-label="Date and time"
          />
          <p className="muted small">It is encrypted now and sent at that time, even if you are offline. If they replace their key before then, they will not be able to read it.</p>
          <div className="row">
            <button type="button" onClick={submit} disabled={busy || !when}>{busy ? 'Scheduling…' : 'Schedule'}</button>
            <button type="button" className="ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </span>
  );
}

// File: client/src/plugins/composerTools/30-schedule.jsx
// End of file