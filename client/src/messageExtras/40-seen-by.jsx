// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/messageExtras/40-seen-by.jsx
// Purpose : The "Seen by ..." line under the user's OWN messages in a group
//           (a messageExtras plug-in; nothing is drawn in direct chats, which have
//           ticks, or under other people's messages). It lists the members who have
//           read up to that message ("Seen by everyone", "Seen by bob, carol", "Seen
//           by bob, carol and 2 others") using the read state that the server shares
//           only between people who both have read receipts switched on
//           (actions/group-receipts.js, lib/seenby.js). A member who turned receipts
//           off never appears, so "everyone" is only shown when all the others do.
// =============================================================================
import { describeSeenBy, seenBy } from '../lib/seenby.js';
import { useStore } from '../lib/store.js';

export default function SeenBy({ m, ctx }) {
  const reads = useStore((s) => (ctx.kind === 'group' ? s.groupreads.byGroup[ctx.id] : undefined));
  const members = useStore((s) => (ctx.kind === 'group' ? s.groups.details[ctx.id]?.members : undefined));
  const meId = useStore((s) => s.me?.id);
  if (ctx.kind !== 'group' || !m.mine || !reads || !members || m.id.startsWith('local:')) return null;

  const line = describeSeenBy(seenBy({ createdAt: m.createdAt, reads, members, meId }), members.length - 1);
  return line ? <div className="seen-by">{line}</div> : null;
}

// File: client/src/messageExtras/40-seen-by.jsx
// End of file