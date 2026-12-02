// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Composer.jsx
// Purpose : The message box. Enter sends, Shift+Enter adds a line (and a
//           composition in progress, for example with an input method, is not
//           cut off). Messages are limited to 3000 characters, which always fits
//           the server's ciphertext limit even for 4-byte characters. The select
//           chooses the kind of message: normal, disappearing after 1 hour or 24
//           hours (the server deletes it then), or burn-after-read, which starts
//           a 10-second or 1-minute countdown when the other person reads it.
//           While typing it tells the other person at most every 3 seconds that
//           you are typing (and that you stopped when you send). The text box is
//           cleared at once when a message is sent; if encryption fails the text
//           is put back and the error is shown. Sending several messages in a row
//           is allowed (they are delivered in order).
// =============================================================================
import { useRef, useState } from 'react';
import { sendMessage, sendTyping } from '../actions/direct.js';

const KINDS = [
  { label: 'Normal message', value: '' },
  { label: 'Disappears after 1 hour', value: 'ttl:3600' },
  { label: 'Disappears after 24 hours', value: 'ttl:86400' },
  { label: 'Burns 10 s after it is read', value: 'burn:10' },
  { label: 'Burns 1 min after it is read', value: 'burn:60' },
];

export default function Composer({ peerId, disabled, onError }) {
  const [text, setText] = useState('');
  const [kind, setKind] = useState('');
  const lastTyping = useRef(0);
  const areaRef = useRef(null);

  async function submit() {
    const body = text.trim();
    if (!body || disabled) return;
    const [type, amount] = kind.split(':');
    const opts = type === 'ttl' ? { ttlSeconds: Number(amount) } : type === 'burn' ? { burnAfterReadSeconds: Number(amount) } : {};
    setText('');
    lastTyping.current = 0;
    sendTyping(peerId, false);
    try {
      await sendMessage(peerId, body, opts);
    } catch (err) {
      setText(body);
      onError(err.message || 'Could not send the message');
    }
    areaRef.current?.focus();
  }

  function onChange(e) {
    setText(e.target.value);
    const now = Date.now();
    if (e.target.value && now - lastTyping.current > 3000) {
      lastTyping.current = now;
      sendTyping(peerId, true);
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Message type" disabled={disabled}>
        {KINDS.map((k) => (
          <option key={k.value} value={k.value}>{k.label}</option>
        ))}
      </select>
      <textarea
        ref={areaRef}
        value={text}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onBlur={() => sendTyping(peerId, false)}
        rows={Math.min(6, Math.max(1, text.split('\n').length))}
        maxLength={3000}
        placeholder="Write an encrypted message…"
        aria-label="Message"
        disabled={disabled}
      />
      <button type="submit" disabled={disabled || !text.trim()}>Send</button>
    </form>
  );
}

// File: client/src/components/Composer.jsx
// End of file