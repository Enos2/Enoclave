// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/05-request-banner.jsx
// Purpose : The banner at the top of a chat with someone whose messages are
//           still a MESSAGE REQUEST. It explains that the person is not in the
//           user's contacts and offers Accept (they can then message and call
//           freely), Decline (their waiting messages are deleted and further
//           messages are silently dropped; they are not told) and Block (decline
//           plus block). Decline and Block leave the chat. Nothing is drawn for
//           people who are not pending requests or for group chats.
// =============================================================================
import { useState } from 'react';
import { acceptRequest, blockSender, declineRequest } from '../actions/social.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../lib/store.js';

export default function RequestBanner({ ctx }) {
  const request = useStore((s) => s.requests.list.find((r) => r.senderId === ctx.id));
  const [busy, setBusy] = useState(false);
  if (ctx.kind !== 'direct' || !request) return null;

  async function act(fn, leave) {
    setBusy(true);
    try {
      await fn(ctx.id);
      if (leave) navigate('/');
    } catch (err) {
      ctx.setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="request-banner">
      <p>
        <strong>@{request.username}</strong> is not in your contacts. They wrote to you first, so these messages are a request. Accept to reply and let them call you.
      </p>
      <div className="row">
        <button type="button" disabled={busy} onClick={() => act(acceptRequest, false)}>Accept</button>
        <button type="button" className="ghost" disabled={busy} onClick={() => act(declineRequest, true)}>Decline</button>
        <button type="button" className="ghost danger-text" disabled={busy} onClick={() => act(blockSender, true)}>Block</button>
      </div>
    </div>
  );
}

// File: client/src/chatPanels/05-request-banner.jsx
// End of file