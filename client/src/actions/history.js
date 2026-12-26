// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/history.js
// Purpose : Loads the page of messages older than the oldest one on screen, for a 1-to-1 or a
//           group chat, and decrypts it on this device. The store's "more" flag says whether
//           another page may exist. The cursor is 1 ms after the oldest message, so nothing
//           in the same millisecond is skipped; repeats are removed.
// =============================================================================
import { api } from '../lib/api.js';
import { PAGE_SIZE, prependOlder } from '../lib/merge.js';
import { getState, setState } from '../lib/store.js';
import { ensurePeer, toView as directView } from './direct.js';
import { toView as groupView } from './groups.js';

export async function loadOlder(kind, id) {
  const slice = kind === 'group' ? 'groups' : 'direct';
  const oldest = (getState()[slice].messages[id] ?? []).find((m) => !m.id.startsWith('local:'));
  if (!oldest) return;
  const before = new Date(oldest.createdAt + 1).toISOString();

  let raw;
  let views;
  if (kind === 'group') {
    ({ messages: raw } = await api.groups.messages(id, { limit: PAGE_SIZE, before }));
    const det = getState().groups.details[id];
    views = await Promise.all(raw.map((m) => groupView(id, det, m)));
  } else {
    const peer = await ensurePeer(id);
    ({ messages: raw } = await api.messages.history(id, PAGE_SIZE, before));
    views = await Promise.all(raw.map((m) => directView(peer, m)));
  }

  setState((s) => {
    const current = s[slice].messages[id];
    if (!current) return {}; // the chat was cleared or the user signed out meanwhile
    return {
      [slice]: {
        ...s[slice],
        messages: { ...s[slice].messages, [id]: prependOlder(current, views) },
        more: { ...s[slice].more, [id]: raw.length === PAGE_SIZE },
      },
    };
  });
}

// File: client/src/actions/history.js
// End of file
