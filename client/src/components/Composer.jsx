// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Composer.jsx
// Purpose : The message box, shared by direct chats and groups. Enter sends,
//           Shift+Enter adds a line (and a composition in progress, for example
//           with an input method, is not cut off). Messages are limited to 3000
//           characters, which always fits the server's ciphertext limit even for
//           4-byte characters. A leading control character that the app uses to
//           mark attachments is removed from typed text, so nobody can type a fake
//           attachment. The select chooses the kind of message: normal,
//           disappearing after 1 hour or 24 hours, or - when allowBurn is true -
//           burn-after-read (a 10-second or 1-minute countdown after the other
//           person reads it). TOOLS: every module in src/plugins/composerTools is
//           drawn as a button row (attach, voice note, schedule, poll ...); each
//           receives { ctx, disabled, onError, text, clear, opts }: ctx is the
//           open chat ({ kind, id }, derived from the URL), text/clear give access
//           to the typed message, opts are the options chosen in the select.
//           HOW IT SENDS: by default a direct message to peerId; a chat that works
//           differently passes send(text, opts) (groups do) and typing(isTyping),
//           or typing={false} for none. While typing it tells the other side at
//           most every 3 seconds. The box is cleared at once when sending; if
//           encryption fails the text is put back and the error is shown.
// =============================================================================
import { useMemo, useRef, useState } from 'react';
import { sendMessage, sendTyping } from '../actions/direct.js';
import { asPlainText } from '../lib/payload.js';
import { plugins } from '../lib/slots.js';
import { useChatTarget } from '../lib/target.js';

const TOOLS = plugins('composerTools');

const KINDS = [
  { label: 'Normal message', value: '' },
  { label: 'Disappears after 1 hour', value: 'ttl:3600' },
  { label: 'Disappears after 24 hours', value: 'ttl:86400' },
  { label: 'Burns 10 s after it is read', value: 'burn:10' },
  { label: 'Burns 1 min after it is read', value: 'burn:60' },
];

function optionsOf(kind) {
  const [type, amount] = kind.split(':');
  if (type === 'ttl') return { ttlSeconds: Number(amount) };
  if (type === 'burn') return { burnAfterReadSeconds: Number(amount) };
  return {};
}

export default function Composer({
  peerId,
  disabled,
  onError,
  send,
  typing,
  allowBurn = true,
  placeholder = 'Write an encrypted message…',
}) {
  const [text, setText] = useState('');
  const [kind, setKind] = useState('');
  const lastTyping = useRef(0);
  const areaRef = useRef(null);
  const target = useChatTarget();

  const kinds = allowBurn ? KINDS : KINDS.filter((k) => !k.value.startsWith('burn'));
  const opts = useMemo(() => optionsOf(kind), [kind]);
  const doSend = send ?? ((body, o) => sendMessage(peerId, body, o));
  const doTyping = typing === false ? null : (typing ?? ((v) => sendTyping(peerId, v)));

  async function submit() {
    const body = asPlainText(text.trim());
    if (!body || disabled) return;
    setText('');
    lastTyping.current = 0;
    doTyping?.(false);
    try {
      await doSend(body, opts);
    } catch (err) {
      setText(body);
      onError(err.message || 'Could not send the message');
    }
    areaRef.current?.focus();
  }

  function onChange(e) {
    setText(e.target.value);
    const now = Date.now();
    if (doTyping && e.target.value && now - lastTyping.current > 3000) {
      lastTyping.current = now;
      doTyping(true);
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
      {TOOLS.length > 0 && (
        <div className="composer-tools">
          {TOOLS.map(({ id, Component }) => (
            <Component key={id} ctx={target} disabled={disabled} onError={onError} text={text} clear={() => setText('')} opts={opts} />
          ))}
        </div>
      )}
      <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Message type" disabled={disabled}>
        {kinds.map((k) => (
          <option key={k.value} value={k.value}>{k.label}</option>
        ))}
      </select>
      <textarea
        ref={areaRef}
        value={text}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onBlur={() => doTyping?.(false)}
        rows={Math.min(6, Math.max(1, text.split('\n').length))}
        maxLength={3000}
        placeholder={placeholder}
        aria-label="Message"
        disabled={disabled}
      />
      <button type="submit" disabled={disabled || !text.trim()}>Send</button>
    </form>
  );
}

// File: client/src/components/Composer.jsx
// End of file