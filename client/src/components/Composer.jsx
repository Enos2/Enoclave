// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Composer.jsx
// Purpose : The message box, shared by direct chats and groups. Enter sends (unless
//           turned off in Settings, lib/sendkey.js), Shift+Enter adds a line (and a composition in progress, for example
//           with an input method, is not cut off). Messages are limited to 3000
//           characters, which always fits the server's ciphertext limit even for
//           4-byte characters and the extra bytes of a reply. A leading control
//           character that the app uses to mark attachments is removed from typed
//           text, so nobody can type a fake attachment. The select chooses the kind
//           of message: normal, disappearing after 1 hour, 24 hours or 7 days, or -
//           when allowBurn is true (the default) - burn-after-read (a 10-second or
//           1-minute countdown after the other person reads it; in a group after
//           EVERY member read it). It STARTS on the chat's default disappearing timer
//           (chat options) and shows that timer even if it is an unusual value;
//           choosing another kind overrides it for this box. DRAFTS: the text typed
//           and not sent is kept per chat in memory (actions/drafts.js) so it is still
//           there after visiting another chat or page; sending clears it. REPLIES: when
//           a reply was started from a message's menu a bar "Replying to @name" shows
//           above the box and the message is sent as a reply payload; the reply state is
//           cleared when the message is sent and put back if sending fails. TOOLS: every
//           module in src/plugins/composerTools is drawn as a button row (attach, voice
//           note, schedule, poll, call, emoji ...); each receives { ctx, disabled,
//           onError, text, clear, insert, opts } - insert(text) appends to the message.
//           HOW IT SENDS: by default a direct message to peerId; a chat that works
//           differently passes send(text, opts) (groups do) and typing(isTyping), or
//           typing={false} for none. While typing it tells the other side at most every
//           3 seconds. The box is cleared at once when sending; if encryption fails the
//           text is put back (above anything typed since, even if another page was
//           opened meanwhile) and the error is shown.
// =============================================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import '../actions/chatprefs.js';
import { sendMessage, sendTyping } from '../actions/direct.js';
import { setDraft } from '../actions/drafts.js';
import { clearReply, startReply } from '../actions/reply.js';
import { describeTtl } from '../lib/chatprefs.js';
import { asPlainText, encodeReply } from '../lib/payload.js';
import { withEmoji } from '../lib/shortcodes.js';
import { restoreText } from '../lib/restore.js';
import { isSendKey } from '../lib/sendkey.js';
import { plugins } from '../lib/slots.js';
import { getState, useStore } from '../lib/store.js';
import { useChatTarget } from '../lib/target.js';

const TOOLS = plugins('composerTools');

const KINDS = [
  { label: 'Normal message', value: '' },
  { label: 'Disappears after 1 hour', value: 'ttl:3600' },
  { label: 'Disappears after 24 hours', value: 'ttl:86400' },
  { label: 'Disappears after 7 days', value: 'ttl:604800' },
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
  const target = useChatTarget();
  const chatKey = target ? `${target.kind}:${target.id}` : null;
  const [text, setText] = useState(() => (chatKey ? getState().drafts.byChat[chatKey] ?? '' : ''));
  const [picked, setPicked] = useState(null);
  const lastTyping = useRef(0);
  const areaRef = useRef(null);
  const pref = useStore((s) => (chatKey ? s.chatprefs.byKey[chatKey] : undefined));
  const reply = useStore((s) => (chatKey ? s.reply.byChat[chatKey] : undefined));

  const defaultKind = pref?.defaultTtlSeconds ? `ttl:${pref.defaultTtlSeconds}` : '';
  const kind = picked ?? defaultKind;
  const kinds = useMemo(() => {
    const list = allowBurn ? KINDS : KINDS.filter((k) => !k.value.startsWith('burn'));
    if (kind.startsWith('ttl:') && !list.some((k) => k.value === kind)) {
      return [...list, { label: `Disappears after ${describeTtl(Number(kind.slice(4)))}`, value: kind }];
    }
    return list;
  }, [allowBurn, kind]);
  const opts = useMemo(() => optionsOf(kind), [kind]);
  const doSend = send ?? ((body, o) => sendMessage(peerId, body, o));
  const doTyping = typing === false ? null : (typing ?? ((v) => sendTyping(peerId, v)));

  useEffect(() => {
    if (chatKey) setDraft(chatKey, text);
  }, [chatKey, text]);

  useEffect(() => {
    if (reply) areaRef.current?.focus();
  }, [reply]);

  async function submit() {
    const typed = withEmoji(asPlainText(text.trim()));
    if (!typed || disabled) return;
    if (typed.length > 3000) {
      onError('Messages are limited to 3000 characters. Please shorten it.');
      return;
    }
    const pending = reply;
    const body = pending ? encodeReply({ text: typed, re: pending }) : typed;
    setText('');
    lastTyping.current = 0;
    doTyping?.(false);
    if (pending && chatKey) clearReply(chatKey);
    try {
      await doSend(body, opts);
    } catch (err) {
      // read the draft from the store: this box may be gone if another page was opened
      const current = chatKey ? getState().drafts.byChat[chatKey] ?? '' : areaRef.current?.value ?? '';
      const restored = restoreText(typed, current);
      if (chatKey) setDraft(chatKey, restored);
      setText(restored);
      if (pending && chatKey) startReply(chatKey, pending);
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
    if (e.key === 'Escape' && reply && chatKey) {
      clearReply(chatKey);
      return;
    }
    if (isSendKey(e)) {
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
      {reply && (
        <div className="reply-bar">
          <span className="grow">
            <strong>Replying to {reply.who ? `@${reply.who}` : 'a message'}</strong>
            <span className="muted small block">{reply.preview}</span>
          </span>
          <button type="button" className="ghost tiny" onClick={() => chatKey && clearReply(chatKey)} aria-label="Cancel reply">✕</button>
        </div>
      )}
      {TOOLS.length > 0 && (
        <div className="composer-tools">
          {TOOLS.map(({ id, Component }) => (
            <Component
              key={id}
              ctx={target}
              disabled={disabled}
              onError={onError}
              text={text}
              clear={() => setText('')}
              insert={(s) => setText((t) => `${t}${s}`.slice(0, 3000))}
              opts={opts}
            />
          ))}
        </div>
      )}
      <select value={kind} onChange={(e) => setPicked(e.target.value)} aria-label="Message type" disabled={disabled}>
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