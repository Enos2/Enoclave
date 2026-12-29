// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageActions/19-speak.jsx
// Purpose : "Read aloud" in the menu of a text message or reply, using an on-device voice.
//           Spoiler parts stay hidden.
// =============================================================================
import { decodePayload } from '../lib/payload.js';
import { speak } from '../lib/speech.js';
import { hideSpoilers } from '../lib/spoiler.js';

export default function SpeakAction({ m, ctx, tools }) {
  if (m.undecryptable) return null;
  const p = decodePayload(m.text);
  if (p.kind !== 'text' && p.kind !== 'reply') return null;

  return (
    <button
      type="button"
      className="menu-item"
      onClick={() => {
        tools.close();
        if (!speak(hideSpoilers(p.text), navigator.language)) ctx.setError('This device has no offline voice for reading aloud.');
      }}
    >
      🔊 Read aloud
    </button>
  );
}

// File: client/src/messageActions/19-speak.jsx
// End of file
