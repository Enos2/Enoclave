// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/GroupChatView.jsx
// Purpose : One group conversation. On mount it opens the group (details, keys,
//           automatic rekey by an admin when needed, decrypted history - see
//           actions/groups.js) and closes it on unmount. It builds the chat context
//           "ctx" for the plug-in components - the SAME shape direct chats use, which
//           is why reactions, replies, edit, star, pin, search, forward, chat options,
//           "seen by" and the pinned bar work in groups without any group-specific
//           code. The header shows the group avatar and name, then "<n> members" (and
//           "announcements" mode) - or, while somebody is typing, "@bob is typing…" -
//           and an Info button that reveals the management panel (components/
//           GroupInfo.jsx). Banners explain why sending is unavailable: the group is
//           waiting for a new key (an admin's device creates it), this device does not
//           yet hold the current key, or the group is announcement-only and the user is
//           not an admin. Messages from other people carry the sender's name above the
//           bubble. Messages whose expiry has passed disappear from the screen at once
//           (a 15-second timer re-checks). The message box offers normal, disappearing
//           and BURN-AFTER-READ messages (the countdown starts when every member has
//           read; a burn message is sent by actions/group-send.js, everything else by
//           actions/groups.js) and tells the group when you type.
// =============================================================================
import { Fragment, useEffect, useMemo, useState } from 'react';
import { sendGroupTyping } from '../actions/group-typing.js';
import { sendGroupBurn } from '../actions/group-send.js';
import { closeGroup, groupContext, openGroup, sendGroupMessage } from '../actions/groups.js';
import { chatPanels } from '../lib/slots.js';
import { sameDay } from '../lib/daylabel.js';
import { useStore } from '../lib/store.js';
import { useStickyScroll } from '../lib/stickyscroll.js';
import Avatar from './Avatar.jsx';
import Composer from './Composer.jsx';
import DayDivider from './DayDivider.jsx';
import GroupInfo from './GroupInfo.jsx';
import Message from './Message.jsx';

export default function GroupChatView({ groupId }) {
  const det = useStore((s) => s.groups.details[groupId]);
  const messages = useStore((s) => s.groups.messages[groupId]);
  const loadError = useStore((s) => s.groups.loadError);
  const typingMap = useStore((s) => s.grouptyping.byGroup[groupId]);
  const meId = useStore((s) => s.me?.id);
  const [error, setError] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const [now, setNow] = useState(Date.now());

  const ready = messages !== undefined;
  const ctx = useMemo(() => ({ ...groupContext(groupId, setError), ready }), [groupId, ready]);
  const isAdmin = det?.group.role === 'admin';
  const canPost = Boolean(det) && det.haveKey && !det.group.needsRekey && (!det.announcementOnly || isAdmin);
  const typers = det && typingMap ? det.members.filter((m) => m.id !== meId && (typingMap[m.id] ?? 0) > Date.now()).map((m) => `@${m.username}`) : [];

  useEffect(() => {
    openGroup(groupId);
    return () => closeGroup(groupId);
  }, [groupId]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const visible = useMemo(() => (messages ?? []).filter((m) => !m.expiresAt || m.expiresAt > now), [messages, now]);

  const { listRef, onScroll, unseen, away, jump } = useStickyScroll(visible[visible.length - 1]);

  const send = (text, opts) => (opts?.burnAfterReadSeconds ? sendGroupBurn(groupId, text, opts) : sendGroupMessage(groupId, text, opts));

  return (
    <section className="chat">
      <header className="chat-head">
        <a className="back" href="#/" aria-label="Back to chats">←</a>
        <Avatar name={det?.group.name ?? '?'} />
        <div className="grow">
          <strong>{det?.group.name ?? '…'}</strong>
          <div className="muted small">
            {typers.length
              ? `${typers.join(', ')} ${typers.length > 1 ? 'are' : 'is'} typing…`
              : det
                ? `${det.members.length} members${det.announcementOnly ? ' · announcements' : ''}`
                : 'End-to-end encrypted'}
          </div>
        </div>
        <button type="button" className="ghost" onClick={() => setShowInfo((v) => !v)}>ℹ️ Info</button>
      </header>

      {showInfo && det && <GroupInfo groupId={groupId} onError={setError} />}
      {chatPanels.map(({ id, Component }) => (
        <Component key={id} ctx={ctx} />
      ))}

      {det?.group.needsRekey && (
        <div className="banner">
          {isAdmin ? 'Creating a new group key…' : 'Waiting for an admin to create a new group key. You can read, but not send, until then.'}
        </div>
      )}
      {det && !det.group.needsRekey && !det.haveKey && (
        <div className="banner">This device does not have the group's current key. If you were just added it should arrive in a moment; older messages cannot be read here.</div>
      )}
      {det?.announcementOnly && !isAdmin && <div className="banner">Only admins can post in this group.</div>}
      {(error || loadError) && <div className="banner error" role="alert">{error || loadError}</div>}

      <div className="messages" ref={listRef} onScroll={onScroll}>
        {messages === undefined && !loadError && <p className="muted center">Loading…</p>}
        {ready && visible.length === 0 && <p className="muted center">No messages yet.</p>}
        {visible.map((m, i) => (
          <Fragment key={m.id}>
          <DayDivider previous={visible[i - 1]} message={m} />
          <div className={`group-msg ${m.mine ? 'mine' : 'theirs'}`}>
            {!m.mine && (i === 0 || visible[i - 1].from !== m.from || !sameDay(visible[i - 1].createdAt, m.createdAt)) && <span className="sender">@{m.fromName ?? 'former member'}</span>}
            <Message m={m} status={m.mine ? m.status : null} ctx={ctx} />
          </div>
          </Fragment>
        ))}
      </div>
      {(unseen || away) && (
        <button type="button" className="new-messages" onClick={jump}>{unseen ? '↓ New messages' : '↓ Latest'}</button>
      )}

      <Composer
        peerId={groupId}
        send={send}
        typing={(isTyping) => sendGroupTyping(groupId, isTyping)}
        placeholder={canPost ? 'Write an encrypted message…' : 'You cannot post right now'}
        disabled={!ready || !canPost}
        onError={setError}
      />
    </section>
  );
}

// File: client/src/components/GroupChatView.jsx
// End of file