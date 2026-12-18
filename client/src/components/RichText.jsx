// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/RichText.jsx
// Purpose : Draws the text of a message with its links and @mentions (the
//           splitting is lib/richtext.js). Everything is rendered as React text, never
//           as HTML. A LINK opens in a new tab with rel="noopener noreferrer nofollow"
//           (the opened page cannot reach this app or learn where the visitor came
//           from) and shows its full address as a tooltip; a look-alike
//           (internationalised) address gets a ⚠ and a warning tooltip. A MENTION of a
//           member of this chat is shown in bold, and with a stronger background when
//           it mentions the reader. The member names come from the open chat: the
//           members of a group, or the two people of a direct chat.
// =============================================================================
import { useMemo } from 'react';
import { tokenize } from '../lib/richtext.js';
import { useStore } from '../lib/store.js';

export default function RichText({ text, ctx }) {
  const members = useStore((s) => (ctx?.kind === 'group' ? s.groups.details[ctx.id]?.members : undefined));
  const peer = useStore((s) => (ctx?.kind === 'direct' ? s.direct.peers[ctx.id]?.username : undefined));
  const me = useStore((s) => s.me?.username);
  const names = useMemo(() => (members ? members.map((m) => m.username) : [peer, me].filter(Boolean)), [members, peer, me]);
  const tokens = useMemo(() => tokenize(text, { names, me }), [text, names, me]);

  return tokens.map((t, i) => {
    if (t.type === 'link') {
      return (
        <a
          key={i}
          className="link-out"
          href={t.href}
          target="_blank"
          rel="noopener noreferrer nofollow"
          title={t.suspicious ? `Unusual address (look-alike letters?): ${t.href}` : t.href}
        >
          {t.text}
          {t.suspicious ? ' ⚠' : ''}
        </a>
      );
    }
    if (t.type === 'mention') {
      return (
        <strong key={i} className={`mention${t.me ? ' me' : ''}`}>
          {t.text}
        </strong>
      );
    }
    return <span key={i}>{t.text}</span>;
  });
}

// File: client/src/components/RichText.jsx
// End of file