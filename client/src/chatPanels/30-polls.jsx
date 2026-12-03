// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/30-polls.jsx
// Purpose : The polls panel under a GROUP chat header (nothing is drawn for direct
//           chats or groups without polls). It loads the group's polls when the
//           chat is ready and the connection is online (and again after every
//           reconnect), and shows them under a "📊 Polls" bar that expands on
//           click. Each poll shows its question, its options with live vote counts
//           and percentage bars, how many voted and when it closes. An open poll
//           offers a button per option: a normal poll lets you change your vote
//           (your choice is marked), an anonymous poll lets you vote once, and
//           nobody - not even the server - can see who voted for what. A closed
//           poll shows the final result. The poll's creator and group admins get
//           Close and Delete. A poll this device cannot decrypt (for example created
//           before the user joined) shows a lock note. Errors go to the chat's error
//           banner.
// =============================================================================
import { useEffect, useState } from 'react';
import { closePoll, deletePoll, loadPolls, votePoll } from '../actions/polls.js';
import { useStore } from '../lib/store.js';

const NONE = [];

function Poll({ poll, canManage, ctx }) {
  const run = async (fn) => {
    ctx.setError('');
    try {
      await fn();
    } catch (err) {
      ctx.setError(err.message);
    }
  };
  const total = poll.totalVotes || 0;
  const locked = poll.closed || (poll.anonymous && poll.hasVoted);

  return (
    <article className="poll">
      <header>
        <strong>{poll.question ?? '🔒 This poll cannot be decrypted on this device.'}</strong>
        <span className="muted small">
          {poll.anonymous ? 'Anonymous · ' : ''}
          {poll.closed ? 'Closed' : poll.closesAt ? `Closes ${new Date(poll.closesAt).toLocaleString()}` : 'Open'} · {total} vote{total === 1 ? '' : 's'}
        </span>
      </header>
      {poll.options?.map((label, i) => {
        const n = poll.tallies?.[i] ?? 0;
        const pct = total ? Math.round((100 * n) / total) : 0;
        const mine = !poll.anonymous && poll.myChoice === i;
        return (
          <button key={i} type="button" className={`poll-option${mine ? ' mine' : ''}`} disabled={locked} onClick={() => run(() => votePoll(poll, i))}>
            <span className="poll-bar" style={{ width: `${pct}%` }} />
            <span className="poll-label">{mine ? '✓ ' : ''}{label}</span>
            <span className="poll-count">{n} · {pct}%</span>
          </button>
        );
      })}
      {poll.anonymous && poll.hasVoted && !poll.closed && <p className="muted small">You voted. Anonymous votes cannot be changed.</p>}
      {canManage && (
        <div className="row">
          {!poll.closed && <button type="button" className="ghost tiny-btn" onClick={() => run(() => closePoll(poll))}>Close poll</button>}
          <button type="button" className="ghost tiny-btn danger-text" onClick={() => window.confirm('Delete this poll for everyone?') && run(() => deletePoll(poll))}>Delete</button>
        </div>
      )}
    </article>
  );
}

export default function Polls({ ctx }) {
  const polls = useStore((s) => s.polls.byGroup[ctx.id] ?? NONE);
  const online = useStore((s) => s.connection === 'online');
  const meId = useStore((s) => s.me?.id);
  const role = useStore((s) => s.groups.details[ctx.id]?.group.role);
  const [open, setOpen] = useState(false);
  const isGroup = ctx.kind === 'group';

  useEffect(() => {
    if (!isGroup || !ctx.ready || !online) return;
    loadPolls(ctx.id).catch(() => {});
  }, [isGroup, ctx.id, ctx.ready, online]);

  if (!isGroup || polls.length === 0) return null;
  const openCount = polls.filter((p) => !p.closed).length;

  return (
    <div className="polls-bar">
      <button type="button" className="pins-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        📊 <span className="grow">Polls</span>
        <span className="muted small">{openCount} open · {polls.length} total {open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="polls-list">
          {polls.map((p) => (
            <Poll key={p.id} poll={p} ctx={ctx} canManage={p.createdBy === meId || role === 'admin'} />
          ))}
        </div>
      )}
    </div>
  );
}

// File: client/src/chatPanels/30-polls.jsx
// End of file