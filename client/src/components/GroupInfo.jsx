// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/GroupInfo.jsx
// Purpose : The group management panel under the group header. EVERYONE sees the
//           member list (name and role) and a "Leave group" button (leaving
//           makes the group get a new key, so people who left cannot read what
//           comes next). ADMINS also get: rename; make admin / remove admin and
//           remove for each member (removing starts a new key epoch - an admin's
//           browser creates it); add a member by searching a username (this
//           device wraps the CURRENT group key for them); pending join requests
//           with Approve (wraps the current key for the requester) and Deny;
//           invite links - choose how long it is valid (1 hour / 1 day / 7 days)
//           and how many people may use it (1 / 5 / 20); the link is shown ONCE
//           with a Copy button because the server keeps only a hash of it, and the
//           list of active links offers Revoke; announcement-only mode (only
//           admins may post); and the self-destruct room timer (never / 1 hour /
//           1 day / 7 days), after which the server deletes the whole group. The
//           server enforces every rule (admins only, last admin, member limits
//           and the privacy settings of the people being added) and its message is
//           shown in the chat's error banner via onError.
// =============================================================================
import { useEffect, useState } from 'react';
import {
  addMember,
  approveRequest,
  denyRequest,
  leaveGroup,
  loadJoinRequests,
  removeMember,
  renameGroup,
  setAnnouncementOnly,
  setRole,
} from '../actions/groups.js';
import { api } from '../lib/api.js';
import { useStore } from '../lib/store.js';
import Avatar from './Avatar.jsx';

const NONE = [];
const TTLS = [['3600', '1 hour'], ['86400', '1 day'], ['604800', '7 days']];
const USES = [['1', '1 person'], ['5', '5 people'], ['20', '20 people']];
const LIFESPANS = [['', 'Never'], ['3600', 'After 1 hour'], ['86400', 'After 1 day'], ['604800', 'After 7 days']];

export default function GroupInfo({ groupId, onError }) {
  const det = useStore((s) => s.groups.details[groupId]);
  const meId = useStore((s) => s.me?.id);
  const requests = useStore((s) => s.groups.joinRequests[groupId] ?? NONE);
  const [name, setName] = useState(det?.group.name ?? '');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [invites, setInvites] = useState([]);
  const [link, setLink] = useState('');
  const [ttl, setTtl] = useState('86400');
  const [uses, setUses] = useState('5');
  const [room, setRoom] = useState(null);
  const [lifespan, setLifespan] = useState('');

  const isAdmin = det?.group.role === 'admin';
  const act = async (fn) => {
    onError('');
    try {
      await fn();
    } catch (err) {
      onError(err.message);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadJoinRequests(groupId).catch(() => {});
    api.invites.list(groupId).then((r) => setInvites(r.invites)).catch(() => {});
    api.rooms.get(groupId).then((r) => setRoom(r.room)).catch(() => {});
  }, [groupId, isAdmin]);

  useEffect(() => {
    const term = q.trim().toLowerCase();
    if (!isAdmin || !/^[a-z0-9_]{2,24}$/.test(term)) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { users } = await api.users.search(term);
        if (!cancelled) setResults(users);
      } catch (err) {
        if (!cancelled) onError(err.message);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, isAdmin, onError]);

  if (!det) return null;
  const memberIds = new Set(det.members.map((m) => m.id));
  const candidates = results.filter((u) => !memberIds.has(u.id));

  const createLink = () =>
    act(async () => {
      const r = await api.invites.create(groupId, { ttlSeconds: Number(ttl), maxUses: Number(uses) });
      setLink(`${window.location.origin}${window.location.pathname}#/join/${r.token}`);
      setInvites((await api.invites.list(groupId)).invites);
    });

  return (
    <div className="info">
      {isAdmin && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && name.trim() !== det.group.name) act(() => renameGroup(groupId, name.trim()));
          }}
        >
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={64} aria-label="Group name" />
          <button type="submit" className="ghost" disabled={!name.trim() || name.trim() === det.group.name}>Rename</button>
        </form>
      )}

      <h4>Members ({det.members.length})</h4>
      {det.members.map((m) => (
        <div key={m.id} className="member">
          <Avatar name={m.username} size={28} />
          <span className="grow">@{m.username}{m.id === meId ? ' (you)' : ''}</span>
          <span className="role">{m.role}</span>
          {isAdmin && m.id !== meId && (
            <>
              <button type="button" className="ghost tiny" onClick={() => act(() => setRole(groupId, m.id, m.role === 'admin' ? 'member' : 'admin'))}>
                {m.role === 'admin' ? 'Remove admin' : 'Make admin'}
              </button>
              <button
                type="button"
                className="ghost tiny danger-text"
                onClick={() => window.confirm(`Remove @${m.username}? The group will get a new key they cannot read.`) && act(() => removeMember(groupId, m.id))}
              >
                Remove
              </button>
            </>
          )}
        </div>
      ))}

      {isAdmin && (
        <>
          <h4>Add a member</h4>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a username…" maxLength={24} autoComplete="off" />
          {candidates.map((u) => (
            <button
              key={u.id}
              type="button"
              className="chat-item"
              onClick={() => act(async () => { await addMember(groupId, u); setQ(''); setResults([]); })}
            >
              <Avatar name={u.username} size={28} />
              <span>Add @{u.username}</span>
            </button>
          ))}

          {requests.length > 0 && (
            <>
              <h4>Join requests ({requests.length})</h4>
              {requests.map((r) => (
                <div key={r.id} className="member">
                  <Avatar name={r.username} size={28} />
                  <span className="grow">@{r.username}</span>
                  <button type="button" className="tiny" onClick={() => act(() => approveRequest(groupId, r))}>Approve</button>
                  <button type="button" className="ghost tiny" onClick={() => act(() => denyRequest(groupId, r.id))}>Deny</button>
                </div>
              ))}
            </>
          )}

          <h4>Invite links</h4>
          <div className="row">
            <select value={ttl} onChange={(e) => setTtl(e.target.value)} aria-label="Valid for">
              {TTLS.map(([v, t]) => <option key={v} value={v}>Valid for {t}</option>)}
            </select>
            <select value={uses} onChange={(e) => setUses(e.target.value)} aria-label="Uses">
              {USES.map(([v, t]) => <option key={v} value={v}>For {t}</option>)}
            </select>
            <button type="button" onClick={createLink}>Create link</button>
          </div>
          {link && (
            <div className="copybox">
              <input readOnly value={link} aria-label="Invite link" onFocus={(e) => e.target.select()} />
              <button type="button" className="ghost" onClick={() => navigator.clipboard?.writeText(link)}>Copy</button>
            </div>
          )}
          {link && <p className="muted small">Copy it now: it is shown only once. People who open it can ask to join; you approve them.</p>}
          {invites.map((i) => (
            <div key={i.id} className="member">
              <span className="grow small">{i.uses}/{i.maxUses} used · expires {new Date(i.expiresAt).toLocaleString()}</span>
              <button
                type="button"
                className="ghost tiny"
                onClick={() => act(async () => { await api.invites.revoke(groupId, i.id); setInvites((await api.invites.list(groupId)).invites); })}
              >
                Revoke
              </button>
            </div>
          ))}

          <h4>Settings</h4>
          <label className="toggle">
            <input type="checkbox" checked={det.announcementOnly} onChange={(e) => act(() => setAnnouncementOnly(groupId, e.target.checked))} />
            <span>Announcement-only<span className="muted small block">Only admins can post. Members can still read, react and vote.</span></span>
          </label>
          <label className="choice">
            <span>
              Self-destruct this group
              <span className="muted small block">{room?.expiresAt ? `Ends ${new Date(room.expiresAt).toLocaleString()}` : 'It stays until everyone leaves.'}</span>
            </span>
            <select
              value={lifespan}
              onChange={(e) => {
                const v = e.target.value;
                setLifespan(v);
                act(async () => {
                  const r = await api.rooms.setLifespan(groupId, v ? Number(v) : null);
                  setRoom({ expiresAt: r.expiresAt });
                });
              }}
            >
              {LIFESPANS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
        </>
      )}

      <button
        type="button"
        className="ghost danger-text"
        onClick={() => window.confirm('Leave this group? You will not be able to read new messages.') && act(() => leaveGroup(groupId))}
      >
        Leave group
      </button>
    </div>
  );
}

// File: client/src/components/GroupInfo.jsx
// End of file