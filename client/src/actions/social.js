// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/social.js
// Purpose : The social side of the app. It owns three slices. requests (list):
//           pending MESSAGE REQUESTS - people you do not know who wrote to you
//           while your privacy setting is "requests" (or "contacts"-only users
//           never receive them). acceptRequest lets the sender message and call
//           you freely; declineRequest deletes their waiting messages on the
//           server and removes the chat here; blockSender declines AND blocks
//           (a 404 from declining - already handled - is ignored). contacts
//           (list, blocks, loaded): your contacts and blocked people, with
//           addContact / removeContact / blockUser / unblockUser; adding or
//           removing a contact asks the server to resend online status
//           ('presence:sync') because online status is shared only between
//           MUTUAL contacts. presence (byUser: userId -> { online, status }):
//           set from the server's snapshot and kept current by live updates; a
//           person who is not a mutual contact (or who hides their status)
//           simply has no entry. Blocking someone also removes them from your
//           contacts on the server.
// =============================================================================
import { api } from '../lib/api.js';
import { emitFast } from '../lib/socket.js';
import { defineSlice, setState } from '../lib/store.js';
import { clearLocal } from './direct.js';

defineSlice('requests', { list: [] });
defineSlice('contacts', { list: [], blocks: [], loaded: false });
defineSlice('presence', { byUser: {} });

// ---- message requests ---------------------------------------------------------------------------

export async function loadRequests() {
  const { requests } = await api.requests.list();
  setState({ requests: { list: requests } });
}

export async function acceptRequest(senderId) {
  await api.requests.accept(senderId);
  await loadRequests();
}

export async function declineRequest(senderId) {
  await api.requests.decline(senderId);
  clearLocal(senderId);
  await loadRequests();
}

export async function blockSender(senderId) {
  try {
    await api.requests.decline(senderId);
  } catch (err) {
    if (err.status !== 404) throw err;
  }
  clearLocal(senderId);
  await api.blocks.add(senderId);
  await Promise.all([loadRequests(), loadContacts()]);
}

// ---- contacts and blocks --------------------------------------------------------------------------

export async function loadContacts() {
  const [c, b] = await Promise.all([api.contacts.list(), api.blocks.list()]);
  setState({ contacts: { list: c.contacts, blocks: b.blocks, loaded: true } });
}

export async function addContact(id) {
  await api.contacts.add(id);
  await loadContacts();
  emitFast('presence:sync');
}

export async function removeContact(id) {
  await api.contacts.remove(id);
  await loadContacts();
  emitFast('presence:sync');
}

export async function blockUser(id) {
  await api.blocks.add(id);
  await loadContacts();
}

export async function unblockUser(id) {
  await api.blocks.remove(id);
  await loadContacts();
}

// ---- online status ------------------------------------------------------------------------------------

export function setPresenceSnapshot(peers) {
  setState({ presence: { byUser: Object.fromEntries(peers.map((p) => [p.userId, { online: p.online, status: p.status }])) } });
}

export function updatePresence({ userId, online, status }) {
  setState((s) => ({ presence: { byUser: { ...s.presence.byUser, [userId]: { online, status } } } }));
}

// File: client/src/actions/social.js
// End of file