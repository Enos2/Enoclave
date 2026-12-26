// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/groups.js
// Purpose : Everything about group chats. It owns the 'groups' slice: list (the
//           user's groups), details (groupId -> { group, members with public
//           keys, announcementOnly, haveKey }), messages (groupId -> list, oldest
//           first), unread (counts since this page loaded), joinRequests (admins:
//           groupId -> pending requests), active (the open group) and loadError.
//           KEYS: ensureKeys downloads my envelopes and unwraps every epoch I
//           lack (actions/group-keys.js); haveKey says whether this device holds
//           the CURRENT epoch's key. maybeRekey - run by an ADMIN's browser
//           whenever the server says the group needs a new key (a member was
//           removed or left, or someone changed device key) - generates a fresh
//           key, wraps it for exactly the current members and posts it; if
//           another admin was faster (409) or the member list changed (400) it
//           reloads and retries once; a guard stops parallel runs in one tab.
//           MESSAGES: openGroup loads details and keys, rekeys if needed, then
//           loads and decrypts the latest 100 messages (each with the key of ITS
//           epoch). sendGroupMessage encrypts with the current epoch's key, shows
//           the message as 'sending', sends it through the socket (the server
//           rejects a stale epoch, a rekey in progress, a non-admin in an
//           announcement-only group ...) and the echo - matched by its unique IV
//           - replaces the temporary entry. receive/edit/delete handlers back
//           the live events. ADMIN ACTIONS: createGroup (generates the key and
//           wraps it for everyone), addMember, removeMember (then rekeys),
//           setRole, renameGroup, leaveGroup, setAnnouncementOnly, join
//           requests (approve wraps the CURRENT key for the requester), and
//           groupContext - the object the message plug-ins receive for a group.
//           Pin reloading for groups is registered here. Message content never
//           leaves this device unencrypted.
// =============================================================================
import { api } from '../lib/api.js';
import { noteArrival, noteRemoval, watchArrivals } from '../lib/arrivals.js';
import { wrapGroupKey } from '../lib/crypto.js';
import { identity } from '../lib/keys.js';
import { keepUnsent, PAGE_SIZE } from '../lib/merge.js';
import { navigate } from '../lib/router.js';
import { emitAck } from '../lib/socket.js';
import { defineSlice, getState, setState } from '../lib/store.js';
import { refreshPeer } from './direct.js';
import { buildEnvelopes, decryptGroup, encryptGroup, getGroupKey, ingestEnvelopes, newGroupKey, saveGroupKey } from './group-keys.js';
import { loadPins, pinReloaders } from './message-extras.js';

defineSlice('groups', { list: [], details: {}, messages: {}, unread: {}, joinRequests: {}, active: null, loadError: null, more: {} });

const NONE = [];
const ms = (iso) => (iso ? Date.parse(iso) : null);
const patch = (fn) => setState((s) => ({ groups: { ...s.groups, ...fn(s.groups) } }));
const setMessages = (groupId, fn) =>
  patch((g) => ({ messages: { ...g.messages, [groupId]: fn(g.messages[groupId] ?? NONE) } }));
const quiet = (promise) => Promise.resolve(promise).catch(() => {});

pinReloaders.group = () => {
  const id = getState().groups.active;
  return id ? loadPins({ kind: 'group', id, key: `group:${id}` }) : undefined;
};

// ---- list and details -------------------------------------------------------------------------

export async function loadGroups() {
  const { groups } = await api.groups.list();
  patch(() => ({ list: groups }));
}

export async function refreshGroup(groupId) {
  const [g, s] = await Promise.all([api.groups.get(groupId), api.groupSettings.get(groupId).catch(() => null)]);
  const det = {
    group: g.group,
    members: g.members,
    announcementOnly: Boolean(s?.settings?.announcementOnly),
    haveKey: Boolean(await getGroupKey(groupId, g.group.epoch)),
  };
  patch((x) => ({
    details: { ...x.details, [groupId]: det },
    list: x.list.map((e) =>
      e.id === groupId
        ? { ...e, name: det.group.name, epoch: det.group.epoch, needsRekey: det.group.needsRekey, role: det.group.role, memberCount: det.members.length }
        : e
    ),
  }));
  return det;
}

async function markKey(groupId) {
  const det = getState().groups.details[groupId];
  if (!det) return;
  const haveKey = Boolean(await getGroupKey(groupId, det.group.epoch));
  patch((g) => (g.details[groupId] ? { details: { ...g.details, [groupId]: { ...g.details[groupId], haveKey } } } : {}));
}

export async function ensureKeys(groupId) {
  const { envelopes } = await api.groups.keys(groupId);
  await ingestEnvelopes(groupId, envelopes);
  await markKey(groupId);
}

const rekeying = new Set();

export async function maybeRekey(groupId) {
  if (rekeying.has(groupId)) return false;
  rekeying.add(groupId);
  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const det = getState().groups.details[groupId];
      if (!det?.group.needsRekey || det.group.role !== 'admin') return false;
      const key = await newGroupKey();
      const envelopes = await buildEnvelopes(key, det.members);
      try {
        const r = await api.groups.rekey(groupId, { fromEpoch: det.group.epoch, envelopes });
        await saveGroupKey(groupId, r.epoch, key);
        await refreshGroup(groupId);
        return true;
      } catch (err) {
        if (err.status !== 409 && err.status !== 400) throw err;
        await refreshGroup(groupId); // another admin was faster, or the member list changed
        await ensureKeys(groupId);
      }
    }
    return false;
  } finally {
    rekeying.delete(groupId);
  }
}

export function dropGroup(groupId) {
  patch((g) => {
    const { [groupId]: _details, ...details } = g.details;
    const { [groupId]: _messages, ...messages } = g.messages;
    const { [groupId]: _requests, ...joinRequests } = g.joinRequests;
    return {
      list: g.list.filter((x) => x.id !== groupId),
      details,
      messages,
      joinRequests,
      active: g.active === groupId ? null : g.active,
    };
  });
  if (window.location.hash.startsWith(`#/group/${groupId}`)) navigate('/');
}

// ---- messages -------------------------------------------------------------------------------------

export async function toView(groupId, det, m) {
  const text = await decryptGroup(groupId, m.epoch, m.ciphertext, m.iv);
  const sender = det?.members.find((x) => x.id === m.from);
  return {
    id: m.id,
    iv: m.iv,
    mine: m.from === getState().me.id,
    from: m.from,
    fromName: sender?.username ?? null,
    epoch: m.epoch,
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

function mergeIncoming(groupId, view) {
  setMessages(groupId, (list) => {
    const pending = view.mine ? list.findIndex((m) => m.iv === view.iv && m.id.startsWith('local:')) : -1;
    if (pending >= 0) {
      const next = list.slice();
      next[pending] = view;
      return next;
    }
    return list.some((m) => m.id === view.id) ? list : [...list, view];
  });
}

export async function openGroup(groupId) {
  patch((g) => ({ active: groupId, loadError: null, unread: { ...g.unread, [groupId]: 0 } }));
  const live = watchArrivals(`group:${groupId}`);
  try {
    await refreshGroup(groupId);
    await ensureKeys(groupId);
    await quiet(maybeRekey(groupId));
    await markKey(groupId);
    const det = getState().groups.details[groupId];
    const { messages } = await api.groups.messages(groupId, { limit: PAGE_SIZE });
    const views = await Promise.all(messages.map((m) => toView(groupId, det, m)));
    if (getState().groups.active !== groupId) return;
    setMessages(groupId, (list) => keepUnsent(list, live.apply(views)));
    patch((g) => ({ more: { ...g.more, [groupId]: messages.length === PAGE_SIZE } }));
  } catch (err) {
    if (getState().groups.active === groupId) patch(() => ({ loadError: err.message }));
  } finally {
    live.stop();
  }
}

export function closeGroup(groupId) {
  patch((g) => (g.active === groupId ? { active: null } : {}));
}

export async function sendGroupMessage(groupId, text, opts = {}) {
  const body = text.trim();
  if (!body) return false;
  const det = getState().groups.details[groupId];
  if (!det) throw new Error('The group is still loading');
  const { epoch } = det.group;
  const keyTag = epoch;
  const sealed = opts.sealed?.keyTag === keyTag ? opts.sealed : { keyTag, ...(await encryptGroup(groupId, epoch, body)) };
  const { ciphertext, iv } = sealed;
  const me = getState().me;
  const local = {
    id: `local:${iv}`,
    iv,
    mine: true,
    from: me.id,
    fromName: me.username,
    epoch,
    text: body,
    undecryptable: false,
    createdAt: Date.now(),
    expiresAt: null,
    editedAt: null,
    burn: null,
    ttl: opts.ttlSeconds ?? null,
    sealed,
    status: 'sending',
    error: null,
  };
  setMessages(groupId, (list) => [...list, local]);

  const payload = { groupId, epoch, ciphertext, iv };
  if (sealed === opts.sealed) payload.retry = true;
  if (opts.ttlSeconds) payload.ttlSeconds = opts.ttlSeconds;
  const ack = await emitAck('group:send', payload);

  if (!ack?.ok) {
    setMessages(groupId, (list) =>
      list.map((m) => (m.iv === iv && m.mine ? { ...m, status: 'failed', error: ack?.error || 'Not sent' } : m))
    );
    if (ack?.epoch) quiet(refreshGroup(groupId).then(() => ensureKeys(groupId)));
    return false;
  }
  setMessages(groupId, (list) => list.map((m) => (m.iv === iv && m.status === 'sending' ? { ...m, status: 'sent' } : m)));
  return true;
}

export async function receiveGroupMessage(m) {
  const { groupId } = m;
  if (!getState().groups.list.some((g) => g.id === groupId)) await quiet(loadGroups());
  let det = getState().groups.details[groupId] ?? (await refreshGroup(groupId).catch(() => null));
  if (!(await getGroupKey(groupId, m.epoch))) await quiet(ensureKeys(groupId));
  let view = await toView(groupId, det, m);
  if (!view.fromName) {
    det = await refreshGroup(groupId).catch(() => det);
    view = await toView(groupId, det, m);
  }
  noteArrival(`group:${groupId}`, view);
  if (groupId in getState().groups.messages) mergeIncoming(groupId, view);
  if (!view.mine && getState().groups.active !== groupId) {
    patch((g) => ({ unread: { ...g.unread, [groupId]: (g.unread[groupId] ?? 0) + 1 } }));
  }
}

export async function receiveGroupEdit(m) {
  if (!(m.groupId in getState().groups.messages)) return;
  const view = await toView(m.groupId, getState().groups.details[m.groupId], m);
  setMessages(m.groupId, (list) => list.map((x) => (x.id === view.id ? { ...view, status: x.status } : x)));
}

export function removeGroupMessage(groupId, messageId) {
  noteRemoval(messageId);
  setMessages(groupId, (list) => list.filter((m) => m.id !== messageId));
}

export async function unsendGroup(groupId, m) {
  if (!m.id.startsWith('local:')) await api.groups.deleteMessage(groupId, m.id);
  removeGroupMessage(groupId, m.id);
}

export async function editGroupMessage(groupId, m, text) {
  const body = text.trim();
  if (!body) throw new Error('The message cannot be empty');
  const { ciphertext, iv } = await encryptGroup(groupId, m.epoch, body); // the server requires the ORIGINAL epoch
  await api.edits.group(m.id, { epoch: m.epoch, ciphertext, iv });
}

export function groupContext(groupId, setError) {
  return {
    kind: 'group',
    id: groupId,
    key: `group:${groupId}`,
    setError,
    edit: (m, text) => editGroupMessage(groupId, m, text),
    unsend: (m) => unsendGroup(groupId, m),
    decrypt: (sm) => decryptGroup(groupId, sm.epoch, sm.ciphertext, sm.iv),
    messageIds: () => (getState().groups.messages[groupId] ?? NONE).map((m) => m.id),
  };
}

// ---- creating and managing groups -------------------------------------------------------------

export async function createGroup(name, users) {
  const peers = await Promise.all(users.map((u) => refreshPeer(u.id))); // fresh public keys
  const key = await newGroupKey();
  const me = { id: getState().me.id, publicKey: identity().publicJwk };
  const envelopes = await buildEnvelopes(key, [me, ...peers]);
  const { group } = await api.groups.create({ name, members: peers.map((p) => p.id), envelopes });
  await saveGroupKey(group.id, group.epoch, key);
  await loadGroups();
  return group.id;
}

async function currentKeyOrThrow(groupId) {
  const det = getState().groups.details[groupId];
  const key = det ? await getGroupKey(groupId, det.group.epoch) : null;
  if (!key) throw new Error("This device does not have the group's current key yet.");
  return key;
}

export async function addMember(groupId, user) {
  const key = await currentKeyOrThrow(groupId);
  const peer = await refreshPeer(user.id);
  const envelope = await wrapGroupKey(key, identity().privateKey, peer.publicKey);
  await api.groups.addMember(groupId, { userId: user.id, ...envelope });
  await refreshGroup(groupId);
}

export async function removeMember(groupId, userId) {
  await api.groups.removeMember(groupId, userId);
  await refreshGroup(groupId);
  await quiet(maybeRekey(groupId));
}

export async function setRole(groupId, userId, role) {
  await api.groups.setRole(groupId, userId, role);
  await refreshGroup(groupId);
}

export async function renameGroup(groupId, name) {
  await api.groups.rename(groupId, name);
  await refreshGroup(groupId);
}

export async function leaveGroup(groupId) {
  await api.groups.leave(groupId);
  dropGroup(groupId);
}

export async function setAnnouncementOnly(groupId, value) {
  await api.groupSettings.set(groupId, value);
  await refreshGroup(groupId);
}

export async function loadJoinRequests(groupId) {
  const { requests } = await api.invites.joinRequests(groupId);
  patch((g) => ({ joinRequests: { ...g.joinRequests, [groupId]: requests } }));
}

export async function approveRequest(groupId, user) {
  const key = await currentKeyOrThrow(groupId);
  const envelope = await wrapGroupKey(key, identity().privateKey, user.publicKey);
  await api.invites.approve(groupId, user.id, envelope);
  await loadJoinRequests(groupId);
  await refreshGroup(groupId);
}

export async function denyRequest(groupId, userId) {
  await api.invites.deny(groupId, userId);
  await loadJoinRequests(groupId);
}

// ---- live group updates ------------------------------------------------------------------------

export async function onGroupUpdated({ groupId, type }) {
  await quiet(loadGroups());
  const known = Boolean(getState().groups.details[groupId]) || getState().groups.active === groupId;
  if (!known && !['member_removed', 'member_left', 'rekey_needed'].includes(type)) return;
  await refreshGroup(groupId).catch(() => null);
  if (['rekeyed', 'created', 'member_added'].includes(type)) await quiet(ensureKeys(groupId));
  await quiet(maybeRekey(groupId));
}

// File: client/src/actions/groups.js
// End of file