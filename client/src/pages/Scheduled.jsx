// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Scheduled.jsx
// Purpose : The Scheduled page at "#/scheduled" (it declares route.nav, so it
//           appears in the menu by itself). Lists the messages the user scheduled
//           and the server has not delivered yet: to whom and at what time, with
//           the disappearing/burn setting and Cancel. The CONTENT is not shown
//           because the server cannot read it and does not keep a readable copy
//           (a message is scheduled from the chat's message box). Failures reported
//           by the server during this session are listed on top with a plain
//           reason (the person only accepts messages from people they know, they
//           have not answered your message request, or you blocked them) and can be
//           dismissed. A message delivered at its time simply appears in the chat.
// =============================================================================
import { useEffect, useState } from 'react';
import { cancelScheduled, dismissFailure, loadScheduled } from '../actions/scheduled.js';
import PageHeader from '../components/PageHeader.jsx';
import { useStore } from '../lib/store.js';

export const route = { path: '/scheduled', nav: { label: 'Scheduled', order: 40 } };

const REASONS = {
  blocked: 'you blocked this person',
  not_accepting: 'this person only accepts messages from people they know',
  request_limit: 'this person has not accepted your message request yet',
};

const kindOf = (s) =>
  s.burnAfterReadSeconds ? ` · burns ${s.burnAfterReadSeconds} s after it is read` : s.ttlSeconds ? ` · disappears ${Math.round(s.ttlSeconds / 60)} min after delivery` : '';

export default function Scheduled() {
  const list = useStore((s) => s.scheduled.list);
  const loaded = useStore((s) => s.scheduled.loaded);
  const failures = useStore((s) => s.scheduled.failures);
  const [error, setError] = useState('');

  useEffect(() => {
    loadScheduled().catch((err) => setError(err.message));
  }, []);

  async function cancel(id) {
    setError('');
    try {
      await cancelScheduled(id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page">
      <PageHeader title="Scheduled messages" />
      <div className="page-body">
        {error && <p className="error" role="alert">{error}</p>}
        {failures.map((f) => (
          <p key={f.id} className="notice danger-note">
            A scheduled message could not be delivered: {REASONS[f.reason] ?? 'the server refused it'}.{' '}
            <button type="button" className="link" onClick={() => dismissFailure(f.id)}>Dismiss</button>
          </p>
        ))}
        {!loaded && !error && <p className="muted">Loading…</p>}
        {loaded && list.length === 0 && <p className="muted">Nothing scheduled. Type a message in a chat, then press 🕒 to choose when it is sent.</p>}
        <ul className="people">
          {list.map((s) => (
            <li key={s.id}>
              <span className="chat-item">
                <span className="grow">
                  To <a href={`#/chat/${s.to}`}>@{s.toUsername}</a> · {new Date(s.deliverAt).toLocaleString()}
                  <span className="muted small">{kindOf(s)}</span>
                </span>
              </span>
              <button type="button" className="ghost" onClick={() => cancel(s.id)}>Cancel</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// File: client/src/pages/Scheduled.jsx
// End of file