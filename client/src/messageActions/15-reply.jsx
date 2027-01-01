// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/15-reply.jsx
// Purpose : "↩ Reply" in the ⋯ menu of a message (not offered for a message this
//           device cannot decrypt). It starts a reply in the message box of this
//           chat (actions/reply.js): the box then shows "Replying to @name" with a
//           one-line preview, and the message that is sent carries that quote inside
//           its encrypted payload (lib/payload.js encodeReply) - the server never
//           sees it. The preview is made from lib/payload.js previewOf, so a file or
//           voice message is quoted by its label and never by its raw content.
// =============================================================================
import { startReply } from '../actions/reply.js';
import { previewOf } from '../lib/payload.js';
import { hideSpoilers } from '../lib/spoiler.js';
import { useStore } from '../lib/store.js';

export default function ReplyAction({ m, ctx, tools }) {
  const meName = useStore((s) => s.me?.username);
  const peerName = useStore((s) => s.direct.peers[ctx.id]?.username);
  if (m.undecryptable) return null;

  const who = m.mine ? meName : ctx.kind === 'group' ? m.fromName : peerName;
  return (
    <button
      type="button"
      className="menu-item"
      onClick={() => {
        tools.close();
        startReply(ctx.key, { id: m.id, who: who ?? '', preview: m.burn ? '🔥 Burn-after-reading message' : hideSpoilers(previewOf(m.text)) });
      }}
    >
      ↩ Reply
    </button>
  );
}

// File: client/src/messageActions/15-reply.jsx
// End of file