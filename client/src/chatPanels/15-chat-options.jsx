// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/15-chat-options.jsx
// Purpose : The "⚙ Chat options" row under the header of every chat, direct or
//           group (a chatPanels plug-in); it expands to: PIN this chat (pinned
//           chats sort to the top of the list; at most 5, the server refuses more
//           and its message is shown), ARCHIVE it (it moves to the collapsible
//           "Archived" list), MUTE notifications for 1 hour, 8 hours, 1 week or until
//           turned back on (the server then sends no push notification for this
//           chat; a running mute shows its end time and an Unmute button), choose a
//           DEFAULT DISAPPEARING TIMER for new messages (the message box then
//           starts on it, and the sender can still pick another kind per message),
//           and EXPORT the messages that are on screen to a text file (after a
//           warning that the file is not encrypted). Everything except the export
//           is stored on the server (actions/chatprefs.js). Errors go to the chat's
//           error banner.
// =============================================================================
import { useState } from 'react';
import { setChatPref } from '../actions/chatprefs.js';
import { describeError } from '../lib/describe.js';
import { saveText } from '../lib/download.js';
import { MUTE_CHOICES, TIMER_CHOICES, describeTtl, isMuted, muteUntilIso } from '../lib/chatprefs.js';
import { exportFilename, formatChatExport } from '../lib/exporttext.js';
import { useStore } from '../lib/store.js';

export default function ChatOptions({ ctx }) {
  const pref = useStore((s) => s.chatprefs.byKey[ctx.key]);
  const messages = useStore((s) => (ctx.kind === 'group' ? s.groups.messages[ctx.id] : s.direct.messages[ctx.id]));
  const title = useStore((s) => (ctx.kind === 'group' ? s.groups.details[ctx.id]?.group.name : s.direct.peers[ctx.id]?.username));
  const meName = useStore((s) => s.me?.username);
  const peerName = useStore((s) => s.direct.peers[ctx.id]?.username);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const pinned = Boolean(pref?.pinned);
  const archived = Boolean(pref?.archived);
  const muted = isMuted(pref);
  const ttl = pref?.defaultTtlSeconds ?? null;

  async function run(fn) {
    setBusy(true);
    ctx.setError('');
    try {
      await fn();
    } catch (err) {
      ctx.setError(describeError(err));
    } finally {
      setBusy(false);
    }
  }
  const set = (patch) => run(() => setChatPref(ctx.kind, ctx.id, patch));

  function exportChat() {
    if (!messages?.length) {
      ctx.setError('There are no messages to export yet.');
      return;
    }
    if (!window.confirm('The exported file is NOT encrypted: anyone who gets the file can read these messages. Continue?')) return;
    const nameOf = (m) => (m.mine ? meName : ctx.kind === 'group' ? m.fromName ?? 'former member' : peerName ?? 'them');
    saveText(exportFilename(title), formatChatExport({ title: title ?? 'chat', messages, nameOf }));
  }

  return (
    <div className="chat-options">
      <button type="button" className="link small" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        ⚙ Chat options{pinned ? ' · 📌' : ''}{muted ? ' · 🔕' : ''}{archived ? ' · archived' : ''}
      </button>
      {open && (
        <div className="options-body" role="group" aria-label="Chat options">
          <div className="row">
            <button type="button" className="ghost" disabled={busy} onClick={() => set({ pinned: !pinned })}>{pinned ? 'Unpin chat' : 'Pin chat'}</button>
            <button type="button" className="ghost" disabled={busy} onClick={() => set({ archived: !archived })}>{archived ? 'Unarchive chat' : 'Archive chat'}</button>
            <button type="button" className="ghost" disabled={busy} onClick={exportChat}>Export chat (text file)</button>
          </div>

          {muted ? (
            <div className="opt-row">
              <span>🔕 Muted until {new Date(pref.mutedUntil).toLocaleString()}</span>
              <button type="button" className="ghost" disabled={busy} onClick={() => set({ mutedUntil: null })}>Unmute</button>
            </div>
          ) : (
            <label className="opt-row">
              Mute notifications
              <select value="" disabled={busy} onChange={(e) => e.target.value && set({ mutedUntil: muteUntilIso(e.target.value) })}>
                <option value="">Not muted</option>
                {MUTE_CHOICES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
          )}

          <label className="opt-row">
            New messages disappear
            <select value={String(ttl ?? '')} disabled={busy} onChange={(e) => set({ defaultTtlSeconds: e.target.value ? Number(e.target.value) : null })}>
              {TIMER_CHOICES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
              {ttl && !TIMER_CHOICES.some((c) => c.value === String(ttl)) && <option value={String(ttl)}>{describeTtl(ttl)}</option>}
            </select>
          </label>
          <p className="muted small">Muting stops notifications for this chat only; calls still ring. The timer is the starting choice of the message box - you can pick another kind for any message.</p>
        </div>
      )}
    </div>
  );
}

// File: client/src/chatPanels/15-chat-options.jsx
// End of file