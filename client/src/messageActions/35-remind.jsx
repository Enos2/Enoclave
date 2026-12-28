// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/35-remind.jsx
// Purpose : "Remind me" in a message's menu: in 10 minutes, 1 hour or 3 hours.
// =============================================================================
import { addReminder } from '../lib/reminders.js';

const CHOICES = [['10 minutes', 10], ['1 hour', 60], ['3 hours', 180]];

export default function RemindAction({ m, ctx, tools }) {
  if (m.id.startsWith('local:')) return null;
  return (
    <span className="remind-row">
      ⏰ Remind me in
      {CHOICES.map(([label, minutes]) => (
        <button
          key={minutes}
          type="button"
          className="link small"
          onClick={() => {
            tools.close();
            addReminder(ctx.kind, ctx.id, m.id, minutes);
          }}
        >
          {label}
        </button>
      ))}
    </span>
  );
}

// File: client/src/messageActions/35-remind.jsx
// End of file