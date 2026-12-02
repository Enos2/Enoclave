// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/message-extras.js
// Purpose : Per-message features, written for BOTH chat kinds ('direct' and
//           'group': the ctx passed in says which API to call), plus the chat
//           context builder for direct chats. It owns three slices: reactions
//           (byMessage: messageId -> [{ userId, reaction }]), stars (ids: the
//           messages the user starred) and pins (byChat: "direct:<id>" /
//           "group:<id>" -> pins as the server returns them, each with the
//           pinned message's ciphertext). REACTIONS: eight fixed reactions;
//           react() updates the screen at once and tells the server (and
//           reloads on failure); loadReactions replaces the entries of the open
//           chat's messages with the server's truth. STARS are private bookmarks:
//           loadStars reads them all, toggleStar flips one. PINS are shared by
//           the chat: loadPins / togglePin; the server enforces the limits (3 per
//           direct chat, 5 per group, admins only in groups). pinReloaders maps a
//           chat kind to a function that reloads the pins of the OPEN chat (the
//           realtime event does not say which chat changed); the direct one is
//           registered here and group chats register theirs. EDIT: editDirect
//           encrypts the new text with the newest key and sends only
//           ciphertext; the live "message:edited" event updates every screen.
//           directContext(peerId, setError) builds the ctx object the plug-in
//           components receive.
// =============================================================================
import { api } from '../lib/api.js';
import { decryptFrom, encryptFor } from '../lib/keys.js';
import { defineSlice, getState, setState } from '../lib/store.js';
import { ensurePeer, unsend } from './direct.js';

export const REACTIONS = {
  thumbs_up: '👍',
  heart: '❤️',
  laugh: '😂',
  wow: '😮',
  sad: '😢',
  pray: '🙏',
  fire: '🔥',
  thumbs_down: '👎',
};

defineSlice('reactions', { byMessage: {} });
defineSlice('stars', { ids: {} });
defineSlice('pins', { byChat: {} });

const isGroup = (ctx) => ctx.kind === 'group';
const NONE = [];

// ---- reactions ------------------------------------------------------------------------------

export function applyReaction(messageId, userId, reaction) {
  setState((s) => {
    const list = (s.reactions.byMessage[messageId] ?? NONE).filter((r) => r.userId !== userId);
    if (reaction) list.push({ userId, reaction });
    const byMessage = { ...s.reactions.byMessage };
    if (list.length) byMessage[messageId] = list;
    else delete byMessage[messageId];
    return { reactions: { byMessage } };
  });
}

export async function loadReactions(ctx) {
  const { reactions } = isGroup(ctx) ? await api.reactions.group(ctx.id) : await api.reactions.conversation(ctx.id);
  setState((s) => {
    const byMessage = { ...s.reactions.byMessage };
    for (const id of ctx.messageIds()) delete byMessage[id];
    return { reactions: { byMessage: { ...byMessage, ...reactions } } };
  });
}

// reaction === null removes the user's reaction.
export async function react(ctx, m, reaction) {
  applyReaction(m.id, getState().me.id, reaction);
  try {
    if (reaction) await (isGroup(ctx) ? api.reactions.setGroup(m.id, reaction) : api.reactions.setDirect(m.id, reaction));
    else await (isGroup(ctx) ? api.reactions.removeGroup(m.id) : api.reactions.removeDirect(m.id));
  } catch (err) {
    loadReactions(ctx).catch(() => {});
    throw err;
  }
}

// ---- stars ------------------------------------------------------------------------------------

export function applyStar(messageId, on) {
  setState((s) => {
    const ids = { ...s.stars.ids };
    if (on) ids[messageId] = true;
    else delete ids[messageId];
    return { stars: { ids } };
  });
}

export async function loadStars() {
  const { starred } = await api.starred.list(200);
  setState({ stars: { ids: Object.fromEntries(starred.map((x) => [x.message.id, true])) } });
}

export async function toggleStar(ctx, m) {
  const on = !getState().stars.ids[m.id];
  if (on) await (isGroup(ctx) ? api.starred.setGroup(m.id) : api.starred.setDirect(m.id));
  else await (isGroup(ctx) ? api.starred.removeGroup(m.id) : api.starred.removeDirect(m.id));
  applyStar(m.id, on);
}

// ---- pins -------------------------------------------------------------------------------------

export async function loadPins(ctx) {
  const { pins } = isGroup(ctx) ? await api.pins.group(ctx.id) : await api.pins.conversation(ctx.id);
  setState((s) => ({ pins: { byChat: { ...s.pins.byChat, [ctx.key]: pins } } }));
}

export async function togglePin(ctx, m) {
  const pinned = (getState().pins.byChat[ctx.key] ?? NONE).some((p) => p.messageId === m.id);
  const call = isGroup(ctx)
    ? pinned ? api.pins.removeGroup : api.pins.setGroup
    : pinned ? api.pins.removeDirect : api.pins.setDirect;
  await call(m.id);
  await loadPins(ctx);
}

export const pinReloaders = {
  direct: () => {
    const peerId = getState().direct.active;
    return peerId ? loadPins({ kind: 'direct', id: peerId, key: `direct:${peerId}` }) : undefined;
  },
};

// ---- direct chats: edit, decrypt, context -----------------------------------------------------

export async function editDirect(peerId, messageId, text) {
  const body = text.trim();
  if (!body) throw new Error('The message cannot be empty');
  const peer = await ensurePeer(peerId);
  const { ciphertext, iv } = await encryptFor(peer, body);
  await api.edits.direct(messageId, { ciphertext, iv });
}

export async function decryptDirect(peerId, serverMessage) {
  const peer = await ensurePeer(peerId);
  return decryptFrom(peer, serverMessage.ciphertext, serverMessage.iv);
}

export function directContext(peerId, setError) {
  return {
    kind: 'direct',
    id: peerId,
    key: `direct:${peerId}`,
    setError,
    edit: (m, text) => editDirect(peerId, m.id, text),
    unsend: (m) => unsend(m.id),
    decrypt: (serverMessage) => decryptDirect(peerId, serverMessage),
    messageIds: () => (getState().direct.messages[peerId] ?? NONE).map((m) => m.id),
  };
}

// File: client/src/actions/message-extras.js
// End of file