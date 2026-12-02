// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/12-groups.jsx
// Purpose : The "Groups" section of the sidebar: a header with a ＋ link to
//           create a group, and the user's groups as plain links to
//           "#/group/<id>". Each row shows the group's initials, name, a 🔑 when
//           the group is waiting for a new encryption key, and a badge with the
//           messages that arrived since the page loaded while the group was not
//           open. The open group is highlighted.
// =============================================================================
import Avatar from '../components/Avatar.jsx';
import { usePath } from '../lib/router.js';
import { useStore } from '../lib/store.js';

export default function Groups() {
  const list = useStore((s) => s.groups.list);
  const unread = useStore((s) => s.groups.unread);
  const path = usePath();

  return (
    <section className="groups" aria-label="Groups">
      <h3>
        Groups
        <a href="#/groups/new" className="plus" aria-label="New group" title="New group">＋</a>
      </h3>
      {list.length === 0 ? (
        <p className="muted small groups-empty">No groups yet.</p>
      ) : (
        <nav className="chats">
          {list.map((g) => (
            <a key={g.id} href={`#/group/${g.id}`} className={`chat-item${path === `/group/${g.id}` ? ' active' : ''}`}>
              <Avatar name={g.name} />
              <span className="grow">{g.name}</span>
              {g.needsRekey && <span title="Waiting for a new encryption key">🔑</span>}
              {unread[g.id] > 0 && <span className="badge">{unread[g.id]}</span>}
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}

// File: client/src/sidebar/12-groups.jsx
// End of file