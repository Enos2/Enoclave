// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/07-reminders.jsx
// Purpose : Shows the reminders whose time has come, each with a button that opens the chat
//           at that message.
// =============================================================================
import { useEffect, useState } from 'react';
import { dropReminder, dueReminders, loadReminders, nextDue } from '../lib/reminders.js';
import { useStore } from '../lib/store.js';

export default function Reminders() {
  const list = useStore((s) => s.reminders.list);
  const [now, setNow] = useState(Date.now);
  const me = useStore((s) => s.me?.id);

  useEffect(() => {
    if (me) loadReminders(me);
  }, [me]);

  useEffect(() => {
    const due = nextDue(list, Date.now());
    setNow(Date.now());
    if (due === null) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), due - Date.now() + 50);
    return () => clearTimeout(timer);
  }, [list, now]);

  function open(r) {
    window.location.hash = `#/${r.kind === 'group' ? 'group' : 'chat'}/${r.id}`;
    dropReminder(r.messageId);
    let tries = 20; // the chat may still be loading
    const find = () => {
      const el = document.getElementById(`m-${r.messageId}`);
      if (el) el.scrollIntoView({ block: 'center' });
      else if ((tries -= 1) > 0) setTimeout(find, 250);
    };
    find();
  }

  return dueReminders(list, now).map((r) => (
    <div key={r.messageId} className="reminder" role="alert">
      <span>⏰ Reminder</span>
      <button type="button" className="link small" onClick={() => open(r)}>Show message</button>
      <button type="button" className="link small" onClick={() => dropReminder(r.messageId)}>Dismiss</button>
    </div>
  ));
}

// File: client/src/sidebar/07-reminders.jsx
// End of file
