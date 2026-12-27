// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/messageBodies/30-reply.jsx
// Purpose : How a REPLY message is drawn (a messageBodies plug-in for kind
//           'reply'): a quoted block with the author's name and a short preview of
//           the message that was answered, then the reply text itself, drawn with
//           safe links and @mentions like any other text. Both come from the
//           decrypted, strictly validated payload (lib/payload.js decodePayload) and
//           are rendered as plain text, so a quote can never inject HTML. The quote is
//           only what the sender wrote into it - the app does not look the original
//           message up - so it is a convenience, not proof of what was said.
// =============================================================================
import { loadOlder } from '../../actions/history.js';
import RichText from '../../components/RichText.jsx';
import { findOlder } from '../../lib/findolder.js';
import { getState } from '../../lib/store.js';

export const kind = 'reply';

export default function ReplyBody({ p, ctx }) {
  async function showOriginal() {
    const slice = ctx.kind === 'group' ? 'groups' : 'direct';
    try {
      const el = await findOlder({
        find: () => document.getElementById(`m-${p.re.id}`),
        canLoad: () => getState()[slice].more[ctx.id],
        load: () => loadOlder(ctx.kind, ctx.id),
      });
      if (!el) {
        ctx.setError('The original message is no longer available.');
        return;
      }
      el.scrollIntoView({ block: 'center' });
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 1600);
    } catch (err) {
      ctx.setError(err.message);
    }
  }

  return (
    <div className="reply-body">
      <button type="button" className="quote quote-link" onClick={showOriginal} title="Show the original message">
        <strong>{p.re.who ? `@${p.re.who}` : 'An earlier message'}</strong>
        <span>{p.re.preview}</span>
      </button>
      <span className="text">
        <RichText text={p.text} ctx={ctx} />
      </span>
    </div>
  );
}

// File: client/src/plugins/messageBodies/30-reply.jsx
// End of file