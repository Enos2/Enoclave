// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Starred.jsx
// Purpose : The Starred page at "#/starred" (it declares route.nav, so it appears
//           in the menu by itself). Stars are PRIVATE bookmarks; the server returns
//           the starred messages as ciphertext and this page decrypts them on this
//           device: direct messages with the key ring of the chat, group messages with
//           the key of their epoch (downloading the group's keys first when needed).
//           Each entry shows who wrote it, where (the person or group), when, the text
//           and a link to the chat; a starred file or voice note shows a short label
//           (📎 name, 🎤 Voice message); "Remove star" unstars it. THE LIST FOLLOWS
//           YOUR STARS: whenever the set of starred messages changes - here, or on
//           another device through the live update - it is loaded again (reading it only
//           once, when the page opened, showed a stale list when a star was saved a
//           moment after the page asked). An entry that cannot be shown (its chat or
//           the person is gone, or it cannot be decrypted here) is not silently
//           dropped: the page counts them and says so, and writes the reason to the
//           browser console. A message that cannot be decrypted on this device shows a
//           lock note.
// =============================================================================
import { useEffect, useState } from 'react';
import { applyStar } from '../actions/message-extras.js';
import { ensurePeer } from '../actions/direct.js';
import { decryptGroup } from '../actions/group-keys.js';
import { ensureKeys, refreshGroup } from '../actions/groups.js';
import PageHeader from '../components/PageHeader.jsx';
import { api } from '../lib/api.js';
import { decryptFrom } from '../lib/keys.js';
import { previewOf } from '../lib/payload.js';
import { hideSpoilers } from '../lib/spoiler.js';
import { useStore } from '../lib/store.js';

export const route = { path: '/starred', nav: { label: 'Starred', order: 30 } };

const show = (raw) => (raw === null ? null : hideSpoilers(previewOf(raw)));

async function describe({ kind, message: m }, meId, groups) {
  if (kind === 'direct') {
    const peerId = m.from === meId ? m.to : m.from;
    const peer = await ensurePeer(peerId);
    return {
      id: m.id,
      kind,
      text: show(await decryptFrom(peer, m.ciphertext, m.iv)),
      who: m.from === meId ? 'You' : `@${peer.username}`,
      where: `@${peer.username}`,
      link: `#/chat/${peerId}`,
      at: Date.parse(m.createdAt),
    };
  }
  let info = groups.get(m.groupId);
  if (!info) {
    info = await refreshGroup(m.groupId);
    await ensureKeys(m.groupId);
    groups.set(m.groupId, info);
  }
  const sender = info.members.find((x) => x.id === m.from);
  return {
    id: m.id,
    kind,
    text: show(await decryptGroup(m.groupId, m.epoch, m.ciphertext, m.iv)),
    who: m.from === meId ? 'You' : `@${sender?.username ?? 'former member'}`,
    where: info.group.name,
    link: `#/group/${m.groupId}`,
    at: Date.parse(m.createdAt),
  };
}

export default function Starred() {
  const meId = useStore((s) => s.me?.id);
  const starKey = useStore((s) => Object.keys(s.stars.ids).sort().join(','));
  const [items, setItems] = useState(null);
  const [hidden, setHidden] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { starred } = await api.starred.list(100);
        const groups = new Map();
        const out = [];
        let skipped = 0;
        for (const entry of starred) {
          try {
            out.push(await describe(entry, meId, groups));
          } catch (err) {
            skipped += 1;
            console.warn('[starred] an entry could not be shown:', err?.message ?? err);
          }
        }
        if (!cancelled) {
          setItems(out);
          setHidden(skipped);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meId, starKey]);

  async function unstar(item) {
    try {
      await (item.kind === 'direct' ? api.starred.removeDirect(item.id) : api.starred.removeGroup(item.id));
      applyStar(item.id, false);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page">
      <PageHeader title="Starred messages" />
      <div className="page-body">
        {error && <p className="error" role="alert">{error}</p>}
        {items === null && !error && <p className="muted">Loading…</p>}
        {items?.length === 0 && hidden === 0 && <p className="muted">No starred messages yet. Open a message's ⋯ menu and choose “Star”.</p>}
        {hidden > 0 && <p className="notice">{hidden} starred message{hidden === 1 ? '' : 's'} could not be shown (the chat may be gone or the message cannot be read on this device).</p>}
        {items?.map((item) => (
          <article key={item.id} className="starred-item">
            <div className="muted small">
              {item.who} · <a href={item.link}>{item.where}</a> · {new Date(item.at).toLocaleString()}
            </div>
            <div className="text">{item.text === null ? '🔒 This message cannot be decrypted on this device.' : item.text}</div>
            <button type="button" className="link small" onClick={() => unstar(item)}>Remove star</button>
          </article>
        ))}
      </div>
    </section>
  );
}

// File: client/src/pages/Starred.jsx
// End of file