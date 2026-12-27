// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/12-groups.jsx
// Purpose : The "Groups" section of the sidebar: a header with a ＋ link to create a
//           group, and the user's groups as plain links to "#/group/<id>". PINNED
//           groups come first (📌); ARCHIVED groups are gathered under a collapsible
//           "Archived (n)" heading inside this section. Each row shows the group's
//           initials, name, 🔕 when muted, a 🔑 when the group is waiting for a new
//           encryption key, and a badge with the messages that arrived since the
//           page loaded while the group was not open (grey when muted). The open group
//           is highlighted.
// =============================================================================
import '../actions/chatprefs.js';
import { nameMatches } from '../lib/chatfilter.js';
import '../actions/drafts.js';
import Avatar from '../components/Avatar.jsx';
import { isMuted, prefKey, splitChats } from '../lib/chatprefs.js';
import { usePath } from '../lib/router.js';
import { useStore } from '../lib/store.js';

function Row({ group, path, unread, pref }) {
  const draft = useStore((s) => s.drafts.byChat[`group:${group.id}`]);
  const q = useStore((s) => s.chatfilter.q);
  const muted = isMuted(pref);
  if (!nameMatches(group.name, q)) return null;
  return (
    <a href={`#/group/${group.id}`} className={`chat-item${path === `/group/${group.id}` ? ' active' : ''}`}>
      <Avatar name={group.name} />
      <span className="grow">{group.name}</span>
      {draft?.trim() && path !== `/group/${group.id}` && <span className="draft-mark">Draft</span>}
      {pref?.pinned && <span title="Pinned" aria-label="Pinned">📌</span>}
      {muted && <span title="Muted" aria-label="Muted">🔕</span>}
      {group.needsRekey && <span title="Waiting for a new encryption key">🔑</span>}
      {unread > 0 && <span className={`badge${muted ? ' muted-badge' : ''}`}>{unread}</span>}
    </a>
  );
}

export default function Groups() {
  const list = useStore((s) => s.groups.list);
  const unread = useStore((s) => s.groups.unread);
  const prefs = useStore((s) => s.chatprefs.byKey);
  const path = usePath();

  const { active, archived } = splitChats(list, prefs, 'group');
  const row = (g) => <Row key={g.id} group={g} path={path} unread={unread[g.id] ?? 0} pref={prefs[prefKey('group', g.id)]} />;

  return (
    <section className="groups" aria-label="Groups">
      <h3>
        Groups
        <a href="#/groups/new" className="plus" aria-label="New group" title="New group">＋</a>
      </h3>
      {list.length === 0 ? (
        <p className="muted small groups-empty">No groups yet.</p>
      ) : (
        <>
          <nav className="chats">{active.map(row)}</nav>
          {archived.length > 0 && (
            <details className="archived">
              <summary>Archived ({archived.length})</summary>
              <nav className="chats" aria-label="Archived groups">{archived.map(row)}</nav>
            </details>
          )}
        </>
      )}
    </section>
  );
}

// File: client/src/sidebar/12-groups.jsx
// End of file