// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/90-announcer.jsx
// Purpose : A screen-reader helper (a chatPanels plug-in, for direct chats and
//           groups). It draws nothing visible: it renders a visually hidden "polite
//           live region" and, whenever a NEW message from somebody else arrives in
//           the open chat, puts "<name>: <message>" into it, so a screen reader
//           reads it aloud without the user having to hunt for it. The history that
//           loads when a chat is opened is NOT read out (the first state seen after
//           the chat is ready is only remembered), a message of your own is never
//           announced, and files and voice notes are read as short labels. Messages
//           that cannot be decrypted are announced as such.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { previewOf } from '../lib/payload.js';
import { hideSpoilers } from '../lib/spoiler.js';
import { useStore } from '../lib/store.js';

export default function Announcer({ ctx }) {
  const last = useStore((s) => {
    const list = ctx.kind === 'group' ? s.groups.messages[ctx.id] : s.direct.messages[ctx.id];
    return list?.length ? list[list.length - 1] : null;
  });
  const peerName = useStore((s) => s.direct.peers[ctx.id]?.username);
  const [text, setText] = useState('');
  const seen = useRef(undefined);

  useEffect(() => {
    if (!ctx.ready) return;
    if (seen.current === undefined) {
      seen.current = last?.id ?? '';
      return;
    }
    if (!last || last.id === seen.current) return;
    seen.current = last.id;
    if (last.mine) return;
    const who = ctx.kind === 'group' ? last.fromName ?? 'Someone' : peerName ?? 'Them';
    setText(`${who}: ${last.undecryptable ? 'a message that cannot be decrypted' : hideSpoilers(previewOf(last.text))}`);
  }, [last, ctx.ready, ctx.kind, peerName]);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}

// File: client/src/chatPanels/90-announcer.jsx
// End of file