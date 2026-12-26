// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/retry.js
// Purpose : Sends a failed message again (same text and the same disappearing or burn setting,
//           so a retry can never make a message live longer) or discards it. If the retry
//           cannot even start, the failed message is put back so its text is not lost.
// =============================================================================
import { setState } from '../lib/store.js';
import { sendMessage } from './direct.js';
import { sendGroupBurn } from './group-send.js';
import { sendGroupMessage } from './groups.js';

function edit(kind, id, fn) {
  const slice = kind === 'group' ? 'groups' : 'direct';
  setState((s) => ({ [slice]: { ...s[slice], messages: { ...s[slice].messages, [id]: fn(s[slice].messages[id] ?? []) } } }));
}

export function discard(kind, id, messageId) {
  edit(kind, id, (list) => list.filter((m) => m.id !== messageId));
}

export async function retry(kind, id, m) {
  const opts = { sealed: m.sealed }; // same bytes, so the server can recognise a copy it already has
  if (m.ttl) opts.ttlSeconds = m.ttl;
  if (m.burn) opts.burnAfterReadSeconds = m.burn;
  discard(kind, id, m.id);
  try {
    if (kind !== 'group') await sendMessage(id, m.text, opts);
    else if (m.burn) await sendGroupBurn(id, m.text, opts);
    else await sendGroupMessage(id, m.text, opts);
  } catch (err) {
    edit(kind, id, (list) => [...list, m]);
    throw err;
  }
}

// File: client/src/actions/retry.js
// End of file
