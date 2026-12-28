// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/chatPanels/91-chime.jsx
// Purpose : Plays the sound when a message arrives in the open chat while the window is not
//           in front. It draws nothing.
// =============================================================================
import { useEffect, useRef } from 'react';
import { isMuted } from '../lib/chatprefs.js';
import { chimeOn, playChime, shouldChime } from '../lib/chime.js';
import { useStore } from '../lib/store.js';

export default function Chime({ ctx }) {
  const last = useStore((s) => s[ctx.kind === 'group' ? 'groups' : 'direct'].messages[ctx.id]?.at(-1));
  const pref = useStore((s) => s.chatprefs.byKey[ctx.key]);
  const seen = useRef(undefined);

  useEffect(() => {
    if (!ctx.ready) return;
    const first = seen.current === undefined; // the loaded history is not "new"
    if (!first && last?.id === seen.current) return;
    seen.current = last?.id ?? '';
    const away = document.visibilityState === 'hidden' || !document.hasFocus();
    if (!first && shouldChime({ enabled: chimeOn(), message: last, muted: isMuted(pref), away })) playChime();
  }, [last?.id, ctx.ready]);

  return null;
}

// File: client/src/chatPanels/91-chime.jsx
// End of file