// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/40-poll.jsx
// Purpose : The 📊 button of the message box (a composerTools plug-in), for GROUP
//           chats only. A small form collects the question (up to 300 characters),
//           2 to 10 different options (up to 100 characters each), whether the poll
//           is anonymous (voters cannot be seen, votes cannot be changed) and an
//           optional closing time (1 hour, 1 day, 7 days). The question and options
//           are encrypted with the group key before they leave this device; the
//           server learns only how many options there are. The new poll appears for
//           everyone through the live event and in the polls panel under the chat
//           header. Errors (group still loading, no group key yet, too long, an
//           announcement-only group where only admins may create polls) go to the
//           chat's error banner.
// =============================================================================
import { useState } from 'react';
import { createPoll } from '../../actions/polls.js';

const CLOSES = [['', 'Stays open'], ['3600', 'Closes after 1 hour'], ['86400', 'Closes after 1 day'], ['604800', 'Closes after 7 days']];

export default function PollTool({ ctx, disabled, onError }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [anonymous, setAnonymous] = useState(false);
  const [closes, setCloses] = useState('');
  const [busy, setBusy] = useState(false);
  if (ctx?.kind !== 'group') return null;

  async function submit(e) {
    e.preventDefault();
    onError('');
    const q = question.trim();
    const opts = options.map((o) => o.trim()).filter(Boolean);
    if (!q) {
      onError('Write the poll question.');
      return;
    }
    if (opts.length < 2) {
      onError('A poll needs at least 2 options.');
      return;
    }
    if (new Set(opts).size !== opts.length) {
      onError('The options must all be different.');
      return;
    }
    setBusy(true);
    try {
      await createPoll(ctx.id, { question: q, options: opts, anonymous, closesInSeconds: closes ? Number(closes) : undefined });
      setQuestion('');
      setOptions(['', '']);
      setAnonymous(false);
      setCloses('');
      setOpen(false);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const setOption = (i, v) => setOptions(options.map((o, n) => (n === i ? v : o)));

  return (
    <span className="tool-wrap">
      <button type="button" className="ghost tool" disabled={disabled} onClick={() => setOpen((v) => !v)} title="Create a poll" aria-label="Create a poll" aria-expanded={open}>
        📊
      </button>
      {open && (
        <form className="tool-pop wide" onSubmit={submit}>
          <strong>New poll</strong>
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} placeholder="Question" aria-label="Question" required />
          {options.map((o, i) => (
            <div key={i} className="row">
              <input value={o} onChange={(e) => setOption(i, e.target.value)} maxLength={100} placeholder={`Option ${i + 1}`} aria-label={`Option ${i + 1}`} />
              {options.length > 2 && (
                <button type="button" className="ghost tiny" onClick={() => setOptions(options.filter((_, n) => n !== i))} aria-label={`Remove option ${i + 1}`}>✕</button>
              )}
            </div>
          ))}
          {options.length < 10 && (
            <button type="button" className="link small" onClick={() => setOptions([...options, ''])}>+ Add an option</button>
          )}
          <label className="toggle">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            <span>Anonymous<span className="muted small block">Nobody can see who voted for what, and votes cannot be changed.</span></span>
          </label>
          <select value={closes} onChange={(e) => setCloses(e.target.value)} aria-label="Closing time">
            {CLOSES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
          <div className="row">
            <button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create poll'}</button>
            <button type="button" className="ghost" onClick={() => setOpen(false)}>Close</button>
          </div>
        </form>
      )}
    </span>
  );
}

// File: client/src/plugins/composerTools/40-poll.jsx
// End of file