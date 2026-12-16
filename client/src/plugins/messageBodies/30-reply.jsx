// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/messageBodies/30-reply.jsx
// Purpose : How a REPLY message is drawn (a messageBodies plug-in for kind
//           'reply'): a quoted block with the author's name and a short preview of
//           the message that was answered, then the reply text itself. Both come
//           from the decrypted, strictly validated payload (lib/payload.js
//           decodePayload) and are rendered as plain text, so a quote can never
//           inject HTML. The quote is only what the sender wrote into it - the app
//           does not look the original message up - so it is a convenience, not
//           proof of what was said.
// =============================================================================
export const kind = 'reply';

export default function ReplyBody({ p }) {
  return (
    <div className="reply-body">
      <blockquote className="quote">
        <strong>{p.re.who ? `@${p.re.who}` : 'An earlier message'}</strong>
        <span>{p.re.preview}</span>
      </blockquote>
      <span className="text">{p.text}</span>
    </div>
  );
}

// File: client/src/plugins/messageBodies/30-reply.jsx
// End of file