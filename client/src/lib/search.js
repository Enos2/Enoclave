// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/search.js
// Purpose : Searching the messages of a chat, pure and tested in Node. The server
//           only holds ciphertext and cannot search it, so the search runs HERE, on
//           the messages that are already decrypted on screen. searchMessages(messages,
//           query, { limit, nameOf, context }) ignores queries shorter than two
//           characters, searches the SAFE PREVIEW of every message (lib/payload.js
//           previewOf: a file or voice message is found by its label, never by its
//           raw content, which holds the decryption key), skips messages this device
//           could not decrypt and unsent temporary ones, matches case-insensitively,
//           returns the newest matches first (at most "limit", default 30) as { id,
//           at, who, before, hit, after } - the text around the match is shortened to
//           "context" characters (default 40) on each side with an ellipsis - and
//           treats line breaks as spaces.
// =============================================================================
import { previewOf } from './payload.js';

export function searchMessages(messages, query, { limit = 30, nameOf = () => '', context = 40 } = {}) {
  const q = String(query ?? '').trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  const newestFirst = [...messages].sort((a, b) => b.createdAt - a.createdAt);
  for (const m of newestFirst) {
    if (m.undecryptable || String(m.id).startsWith('local:')) continue;
    const original = previewOf(m.text).replace(/\s+/g, ' ');
    const lowered = original.toLowerCase();
    const text = lowered.length === original.length ? original : lowered;
    const at = lowered.indexOf(q);
    if (at < 0) continue;
    const end = at + q.length;
    out.push({
      id: m.id,
      at: m.createdAt,
      who: nameOf(m),
      before: (at > context ? '…' : '') + text.slice(Math.max(0, at - context), at),
      hit: text.slice(at, end),
      after: text.slice(end, end + context) + (text.length > end + context ? '…' : ''),
    });
    if (out.length >= limit) break;
  }
  return out;
}

// File: client/src/lib/search.js
// End of file