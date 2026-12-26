// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/group-send.js
// Purpose : Sending a BURN-AFTER-READ message to a group. actions/groups.js
//           sendGroupMessage only handles normal and disappearing messages, so this
//           module adds the burn kind without changing that file: it encrypts with
//           the group's current key, shows the message at once as 'sending' in the
//           same shape the group chat uses (the live echo from the server replaces it,
//           matched by its unique IV), and sends 'group:send' with
//           burnAfterReadSeconds. The server accepts it only from a member who holds
//           the current key epoch, in a group that is not waiting for a new key and,
//           in an announcement-only group, only from an admin; a refusal marks the
//           message "Not sent" with the server's reason (and reloads the group when
//           the key is out of date). The countdown starts only when every member has
//           read it (actions/group-receipts.js).
// =============================================================================
import { emitAck } from '../lib/socket.js';
import { getState, setState } from '../lib/store.js';
import { encryptGroup } from './group-keys.js';
import { ensureKeys, refreshGroup } from './groups.js';

const quiet = (promise) => Promise.resolve(promise).catch(() => {});
const setList = (groupId, fn) =>
  setState((s) => ({ groups: { ...s.groups, messages: { ...s.groups.messages, [groupId]: fn(s.groups.messages[groupId] ?? []) } } }));

export async function sendGroupBurn(groupId, text, opts = {}) {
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
    burn: opts.burnAfterReadSeconds ?? null,
    status: 'sending',
    error: null,
    sealed,
  };
  setList(groupId, (list) => [...list, local]);

  const ack = await emitAck('group:send', { groupId, epoch, ciphertext, iv, burnAfterReadSeconds: opts.burnAfterReadSeconds, retry: sealed === opts.sealed || undefined });
  if (!ack?.ok) {
    setList(groupId, (list) => list.map((m) => (m.iv === iv && m.mine ? { ...m, status: 'failed', error: ack?.error || 'Not sent' } : m)));
    if (ack?.epoch) quiet(refreshGroup(groupId).then(() => ensureKeys(groupId)));
    return false;
  }
  setList(groupId, (list) => list.map((m) => (m.iv === iv && m.status === 'sending' ? { ...m, status: 'sent' } : m)));
  return true;
}

// File: client/src/actions/group-send.js
// End of file