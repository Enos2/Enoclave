// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/shared.js
// Purpose : Collects the files and links of the messages on screen, newest first.
// =============================================================================
import { decodePayload } from './payload.js';
import { tokenize } from './richtext.js';

export function sharedItems(messages) {
  const items = [];
  for (const m of [...messages].reverse()) {
    if (m.undecryptable) continue;
    const p = decodePayload(m.text);
    if (p.kind === 'file') items.push({ id: m.id, type: 'file', label: p.name, at: m.createdAt });
    if (p.kind !== 'text' && p.kind !== 'reply') continue;
    for (const t of tokenize(p.text)) {
      if (t.type === 'link') items.push({ id: m.id, type: 'link', label: t.href, at: m.createdAt });
    }
  }
  return items;
}

// File: client/src/lib/shared.js
// End of file
