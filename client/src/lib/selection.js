// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/selection.js
// Purpose : Which messages of which chat are selected for copying (memory only), and how they
//           are written out as text.
// =============================================================================
import { decodePayload, previewOf } from './payload.js';
import { defineSlice, setState } from './store.js';

defineSlice('selection', { chat: null, ids: [] });

export function toggleSelected(chat, id) {
  setState((s) => {
    const ids = s.selection.chat === chat ? s.selection.ids : [];
    return { selection: { chat, ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] } };
  });
}

export const clearSelected = () => setState(() => ({ selection: { chat: null, ids: [] } }));

// Lines in the order of the chat. Burn-after-reading and unreadable messages are left out.
export function transcript(messages, ids, nameOf) {
  return messages
    .filter((m) => ids.includes(m.id) && !m.burn && !m.undecryptable)
    .map((m) => {
      const p = decodePayload(m.text);
      const body = p.kind === 'text' || p.kind === 'reply' ? p.text : previewOf(m.text);
      return `[${new Date(m.createdAt).toLocaleString('en-GB')}] ${nameOf(m)}: ${body}`;
    })
    .join('\n');
}

// File: client/src/lib/selection.js
// End of file
