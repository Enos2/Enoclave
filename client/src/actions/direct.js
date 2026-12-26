// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/direct.js
// Purpose : Everything about 1-to-1 chats. It owns the 'direct' slice:
//           conversations (server order, newest first), peers (id -> { id,
//           username, publicKey }), messages (peerId -> list, oldest first),
//           cursors (peerId -> time up to which the PEER has read), typing
//           (peerId -> time until which "typing" shows), unread (peerId ->
//           count since this page loaded), active (the open chat) and loadError.
//           openChat always refetches the peer's CURRENT public key (so a key
//           change is noticed), loads and decrypts the latest 100 messages,
//           then syncReceipts sends delivery confirmations for what is new and
//           - only while the page is visible - the read receipt, and starts
//           burn-after-read timers (message:read). sendMessage encrypts with the
//           newest key, shows the message at once as 'sending', and sends it
//           through the socket; the server's echo (matched by its unique IV)
//           replaces the temporary entry; a refusal marks it 'failed' with the
//           server's reason. NOTE: a message the server silently drops (the
//           recipient blocked or declined you) stays 'sent' - by design, you are
//           not told. receiveMessage handles live messages, edits, deletions,
//           clears, delivery ticks, read cursors, burn timers and typing.
//           unsend, clearChat, markActiveRead and resync complete the set.
//           Message content never leaves this device unencrypted.
// =============================================================================
import { api } from '../lib/api.js';
import { noteArrival, noteRemoval, watchArrivals } from '../lib/arrivals.js';
import { decryptFrom, encryptFor } from '../lib/keys.js';
import { keepUnsent, PAGE_SIZE } from '../lib/merge.js';
import { emitAck, emitFast } from '../lib/socket.js';
import { defineSlice, getState, setState } from '../lib/store.js';

defineSlice('direct', {
  conversations: [],
  peers: {},
  messages: {},
  cursors: {},
  typing: {},
  unread: {},
  active: null,
  loadError: null,
  more: {},
});

const patch = (fn) => setState((s) => ({ direct: { ...s.direct, ...fn(s.direct) } }));
const setMessages = (peerId, fn) =>
  patch((d) => ({ messages: { ...d.messages, [peerId]: fn(d.messages[peerId] ?? []) } }));
const ms = (iso) => (iso ? Date.parse(iso) : null);
const isViewing = (peerId) => getState().direct.active === peerId && document.visibilityState === 'visible';

// ---- peers and messages -------------------------------------------------------------------------

export async function refreshPeer(peerId) {
  const { user } = await api.users.key(peerId);
  const peer = { id: user.id, username: user.username, publicKey: user.publicKey };
  patch((d) => ({ peers: { ...d.peers, [peerId]: peer } }));
  return peer;
}

export async function ensurePeer(peerId) {
  return getState().direct.peers[peerId] ?? refreshPeer(peerId);
}

export async function toView(peer, m) {
  const text = await decryptFrom(peer, m.ciphertext, m.iv);
  return {
    id: m.id,
    iv: m.iv,
    mine: m.from === getState().me.id,
    text: text ?? '',
    undecryptable: text === null,
    createdAt: ms(m.createdAt),
    expiresAt: ms(m.expiresAt),
    editedAt: ms(m.editedAt),
    burn: m.burnAfterReadSeconds ?? null,
    status: 'sent',
    error: null,
  };
}

function mergeIncoming(peerId, view) {
  setMessages(peerId, (list) => {
    const pending = view.mine ? list.findIndex((m) => m.iv === view.iv && m.id.startsWith('local:')) : -1;
    if (pending >= 0) {
      const next = list.slice();
      next[pending] = view;
      return next;
    }
    return list.some((m) => m.id === view.id) ? list : [...list, view];
  });
}

// ---- conversation list --------------------------------------------------------------------------

export async function loadConversations() {
  const { conversations } = await api.messages.conversations();
  patch(() => ({ conversations }));
}

function moveToTop(peerId, username) {
  patch((d) => {
    const existing = d.conversations.find((c) => c.id === peerId);
    const entry = existing ?? (username ? { id: peerId, username } : null);
    if (!entry) return {};
    return { conversations: [entry, ...d.conversations.filter((c) => c.id !== peerId)] };
  });
}

// ---- opening a chat and receipts ------------------------------------------------------------

function startBurns(list) {
  let n = 0;
  for (const m of list) {
    if (!m.mine && m.burn && !m.expiresAt && !m.id.startsWith('local:') && n < 20) {
      emitFast('message:read', { id: m.id });
      n += 1;
    }
  }
}

async function syncReceipts(peerId, views) {
  let mineAt = 0;
  try {
    const r = await api.receipts.direct(peerId);
    mineAt = r.mine ? Date.parse(r.mine) : 0;
    patch((d) => ({ cursors: { ...d.cursors, [peerId]: r.theirs ? Date.parse(r.theirs) : 0 } }));
  } catch {
    /* receipts are optional */
  }
  const incoming = views.filter((v) => !v.mine && v.createdAt > mineAt);
  for (let i = 0; i < incoming.length; i += 50) {
    emitFast('message:delivered', { ids: incoming.slice(i, i + 50).map((v) => v.id) });
  }
  if (isViewing(peerId)) {
    if (incoming.length) emitFast('receipt:read', { peerId, upTo: incoming[incoming.length - 1].id });
    startBurns(views);
  }
}

export async function openChat(peerId) {
  patch((d) => ({ active: peerId, loadError: null, unread: { ...d.unread, [peerId]: 0 } }));
  const live = watchArrivals(`direct:${peerId}`);
  try {
    const peer = await refreshPeer(peerId);
    const { messages } = await api.messages.history(peerId, PAGE_SIZE);
    const views = await Promise.all(messages.map((m) => toView(peer, m)));
    if (getState().direct.active !== peerId) return;
    setMessages(peerId, (list) => keepUnsent(list, live.apply(views)));
    patch((d) => ({ more: { ...d.more, [peerId]: messages.length === PAGE_SIZE } }));
    await syncReceipts(peerId, views);
  } catch (err) {
    if (getState().direct.active === peerId) patch(() => ({ loadError: err.message }));
  } finally {
    live.stop();
  }
}

export function closeChat(peerId) {
  patch((d) => (d.active === peerId ? { active: null } : {}));
}

// Called when the page becomes visible again: send the read receipt and start burn timers.
export function markActiveRead() {
  const { active, messages } = getState().direct;
  if (!active || document.visibilityState !== 'visible') return;
  const list = messages[active] ?? [];
  const incoming = list.filter((m) => !m.mine && !m.id.startsWith('local:'));
  if (incoming.length) emitFast('receipt:read', { peerId: active, upTo: incoming[incoming.length - 1].id });
  startBurns(list);
  patch((d) => ({ unread: { ...d.unread, [active]: 0 } }));
}

export async function resync() {
  await loadConversations();
  const { active } = getState().direct;
  if (active) await openChat(active);
}

// ---- sending and changing messages ----------------------------------------------------------

export async function sendMessage(peerId, text, opts = {}) {
  const body = text.trim();
  if (!body) return false;
  const peer = await ensurePeer(peerId);
  const keyTag = JSON.stringify(peer.publicKey);
  const sealed = opts.sealed?.keyTag === keyTag ? opts.sealed : { keyTag, ...(await encryptFor(peer, body)) };
  const { ciphertext, iv } = sealed;
  const local = {
    id: `local:${iv}`,
    iv,
    mine: true,
    text: body,
    undecryptable: false,
    createdAt: Date.now(),
    expiresAt: null,
    editedAt: null,
    burn: opts.burnAfterReadSeconds ?? null,
    ttl: opts.ttlSeconds ?? null,
    sealed,
    status: 'sending',
    error: null,
  };
  setMessages(peerId, (list) => [...list, local]);

  const payload = { to: peerId, ciphertext, iv };
  if (sealed === opts.sealed) payload.retry = true;
  if (opts.ttlSeconds) payload.ttlSeconds = opts.ttlSeconds;
  if (opts.burnAfterReadSeconds) payload.burnAfterReadSeconds = opts.burnAfterReadSeconds;
  const ack = await emitAck('message:send', payload);

  if (!ack?.ok) {
    setMessages(peerId, (list) =>
      list.map((m) => (m.iv === iv && m.mine ? { ...m, status: 'failed', error: ack?.error || 'Not sent' } : m))
    );
    return false;
  }
  setMessages(peerId, (list) => list.map((m) => (m.iv === iv && m.status === 'sending' ? { ...m, status: 'sent' } : m)));
  moveToTop(peerId, peer.username);
  return true;
}

export function removeMessage(messageId) {
  noteRemoval(messageId);
  patch((d) => {
    const messages = {};
    for (const [peerId, list] of Object.entries(d.messages)) messages[peerId] = list.filter((m) => m.id !== messageId);
    return { messages };
  });
}

export async function unsend(messageId) {
  if (!messageId.startsWith('local:')) await api.messages.deleteItem(messageId);
  removeMessage(messageId);
}

export function clearLocal(peerId) {
  patch((d) => ({
    messages: { ...d.messages, [peerId]: [] },
    conversations: d.conversations.filter((c) => c.id !== peerId),
  }));
}

export async function clearChat(peerId) {
  await api.messages.clear(peerId);
  clearLocal(peerId);
}

export function sendTyping(peerId, typing) {
  emitFast('typing:set', { to: peerId, typing });
}

// ---- live events (called from events/direct.js) ---------------------------------------------

export async function receiveMessage(m) {
  const meId = getState().me.id;
  const peerId = m.from === meId ? m.to : m.from;
  let peer;
  try {
    peer = await ensurePeer(peerId);
  } catch {
    return;
  }
  let view = await toView(peer, m);
  if (view.undecryptable) {
    try {
      const fresh = await refreshPeer(peerId); // the peer may have replaced their key
      view = await toView(fresh, m);
    } catch {
      /* keep the undecryptable view */
    }
  }

  noteArrival(`direct:${peerId}`, view);
  if (peerId in getState().direct.messages) mergeIncoming(peerId, view);
  moveToTop(peerId, peer.username);

  if (!view.mine) {
    emitFast('message:delivered', { ids: [view.id] });
    if (isViewing(peerId)) {
      emitFast('receipt:read', { peerId, upTo: view.id });
      if (view.burn) emitFast('message:read', { id: view.id });
    } else {
      patch((d) => ({ unread: { ...d.unread, [peerId]: (d.unread[peerId] ?? 0) + 1 } }));
    }
  }
}

export async function receiveEdit(m) {
  const meId = getState().me.id;
  const peerId = m.from === meId ? m.to : m.from;
  const peer = getState().direct.peers[peerId];
  if (!peer || !(peerId in getState().direct.messages)) return;
  const view = await toView(peer, m);
  setMessages(peerId, (list) => list.map((x) => (x.id === view.id ? { ...view, status: x.status } : x)));
}

export function setDelivered(messageId) {
  patch((d) => {
    const messages = {};
    for (const [peerId, list] of Object.entries(d.messages)) {
      messages[peerId] = list.map((m) => (m.id === messageId && m.status === 'sent' ? { ...m, status: 'delivered' } : m));
    }
    return { messages };
  });
}

export function setCursor(peerId, time) {
  patch((d) => ({ cursors: { ...d.cursors, [peerId]: Math.max(d.cursors[peerId] ?? 0, time) } }));
}

export function setBurning(messageId, expiresAt) {
  patch((d) => {
    const messages = {};
    for (const [peerId, list] of Object.entries(d.messages)) {
      messages[peerId] = list.map((m) => (m.id === messageId ? { ...m, expiresAt: Date.parse(expiresAt) } : m));
    }
    return { messages };
  });
}

export function setTyping(from, typing) {
  patch((d) => ({ typing: { ...d.typing, [from]: typing ? Date.now() + 6000 : 0 } }));
  if (typing) {
    setTimeout(() => patch((d) => (d.typing[from] && d.typing[from] <= Date.now() ? { typing: { ...d.typing, [from]: 0 } } : {})), 6100);
  }
}

// File: client/src/actions/direct.js
// End of file