// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/api.js
// Purpose : The complete client for the Enoclave HTTP API - every endpoint the
//           backend offers is listed here once, grouped by area, so adding a
//           screen later never means editing this file. send() calls fetch with
//           credentials: 'include' (the login session is an httpOnly cookie that
//           JavaScript cannot read), sends JSON, and turns every failure into an
//           ApiError carrying the HTTP status, the server's message and the
//           parsed body (for example { twoFactorRequired: true } at login, or
//           retryAfter in seconds on a 429). A network failure becomes
//           ApiError status 0. Binary calls (file upload and download, account
//           export) use raw(). Message and file CONTENT is always encrypted by
//           the caller before it reaches this module; the server only ever sees
//           ciphertext.
// =============================================================================
import { API_BASE } from './config.js';

export class ApiError extends Error {
  constructor(status, message, data = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const OFFLINE = 'Cannot reach the server. Check your connection and try again.';

async function send(method, path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    const retryAfter = Number(res.headers.get('retry-after')) || null;
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, { ...(data ?? {}), retryAfter });
  }
  return data;
}

async function raw(method, path, body, headers) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { method, credentials: 'include', headers, body });
  } catch {
    throw new ApiError(0, OFFLINE);
  }
  if (!res.ok) {
    let data = null;
    try {
      data = await res.json();
    } catch {
      /* not JSON */
    }
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`, data ?? {});
  }
  return res;
}

const get = (p) => send('GET', p);
const post = (p, b = {}) => send('POST', p, b);
const put = (p, b = {}) => send('PUT', p, b);
const del = (p, b) => send('DELETE', p, b);
const e = encodeURIComponent;
const qs = (o = {}) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null) s.set(k, String(v));
  const t = s.toString();
  return t ? `?${t}` : '';
};

export const api = {
  auth: {
    me: () => get('/auth/me'),
    register: (b) => post('/auth/register', b),
    login: (b) => post('/auth/login', b),
    logout: () => post('/auth/logout'),
    logoutAll: () => post('/auth/logout-all'),
  },
  users: {
    search: (q) => get(`/users/search${qs({ q })}`),
    key: (id) => get(`/users/${e(id)}/key`),
    rotateKey: (publicKey, password) => put('/users/me/key', { publicKey, password }),
    remove: (password) => del('/users/me', { password }),
  },
  messages: {
    conversations: () => get('/messages'),
    history: (peerId, limit = 100, before) => get(`/messages/${e(peerId)}${qs({ limit, before })}`),
    deleteItem: (id) => del(`/messages/item/${e(id)}`),
    clear: (peerId) => del(`/messages/${e(peerId)}`),
  },
  sessions: {
    list: () => get('/sessions'),
    events: () => get('/sessions/events'),
    revoke: (id) => del(`/sessions/${e(id)}`),
    revokeOthers: () => del('/sessions'),
  },
  contacts: {
    list: () => get('/contacts'),
    add: (userId) => post('/contacts', { userId }),
    remove: (id) => del(`/contacts/${e(id)}`),
  },
  blocks: {
    list: () => get('/blocks'),
    add: (userId) => post('/blocks', { userId }),
    remove: (id) => del(`/blocks/${e(id)}`),
  },
  groups: {
    list: () => get('/groups'),
    create: (b) => post('/groups', b),
    get: (id) => get(`/groups/${e(id)}`),
    rename: (id, name) => put(`/groups/${e(id)}`, { name }),
    addMember: (id, b) => post(`/groups/${e(id)}/members`, b),
    removeMember: (id, userId) => del(`/groups/${e(id)}/members/${e(userId)}`),
    leave: (id) => post(`/groups/${e(id)}/leave`),
    setRole: (id, userId, role) => put(`/groups/${e(id)}/members/${e(userId)}/role`, { role }),
    rekey: (id, b) => post(`/groups/${e(id)}/rekey`, b),
    keys: (id) => get(`/groups/${e(id)}/keys`),
    messages: (id, params) => get(`/groups/${e(id)}/messages${qs(params)}`),
    deleteMessage: (id, messageId) => del(`/groups/${e(id)}/messages/${e(messageId)}`),
  },
  invites: {
    create: (groupId, b) => post(`/groups/${e(groupId)}/invites`, b),
    list: (groupId) => get(`/groups/${e(groupId)}/invites`),
    revoke: (groupId, inviteId) => del(`/groups/${e(groupId)}/invites/${e(inviteId)}`),
    preview: (token) => post('/invites/preview', { token }),
    redeem: (token) => post('/invites/redeem', { token }),
    joinRequests: (groupId) => get(`/groups/${e(groupId)}/join-requests`),
    approve: (groupId, userId, b) => post(`/groups/${e(groupId)}/join-requests/${e(userId)}/approve`, b),
    deny: (groupId, userId) => del(`/groups/${e(groupId)}/join-requests/${e(userId)}`),
  },
  rooms: {
    get: (id) => get(`/rooms/${e(id)}`),
    setLifespan: (id, lifespanSeconds) => put(`/rooms/${e(id)}/lifespan`, { lifespanSeconds }),
  },
  files: {
    init: (b) => post('/files/init', b),
    upload: async (id, bytes) =>
      (await raw('PUT', `/api/files/${e(id)}/content`, bytes, { 'Content-Type': 'application/octet-stream' })).json(),
    link: (id) => get(`/files/${e(id)}/link`),
    download: async (url) => (await raw('GET', url)).arrayBuffer(),
    remove: (id) => del(`/files/${e(id)}`),
  },
  settings: { get: () => get('/settings'), update: (b) => put('/settings', b) },
  privacy: { get: () => get('/privacy'), update: (b) => put('/privacy', b) },
  groupPrivacy: { get: () => get('/group-privacy'), set: (whoCanAdd) => put('/group-privacy', { whoCanAdd }) },
  groupSettings: {
    get: (groupId) => get(`/group-settings/${e(groupId)}`),
    set: (groupId, announcementOnly) => put(`/group-settings/${e(groupId)}`, { announcementOnly }),
  },
  requests: {
    list: () => get('/requests'),
    accept: (senderId) => post(`/requests/${e(senderId)}/accept`),
    decline: (senderId) => post(`/requests/${e(senderId)}/decline`),
  },
  receipts: {
    direct: (peerId) => get(`/receipts/direct/${e(peerId)}`),
    group: (groupId) => get(`/receipts/group/${e(groupId)}`),
  },
  reports: { create: (b) => post('/reports', b), mine: () => get('/reports/mine') },
  account: {
    changePassword: (b) => put('/account/password', b),
    exportData: async (password) =>
      (await raw('POST', '/api/account/export', JSON.stringify({ password }), { 'Content-Type': 'application/json' })).blob(),
    security: () => get('/account/security'),
  },
  profile: { get: () => get('/profile'), changeUsername: (password, username) => put('/profile/username', { password, username }) },
  twoFactor: {
    status: () => get('/two-factor/status'),
    setup: (password) => post('/two-factor/setup', { password }),
    enable: (code) => post('/two-factor/enable', { code }),
    disable: (b) => post('/two-factor/disable', b),
    recoveryCodes: (b) => post('/two-factor/recovery-codes', b),
  },
  scheduled: {
    create: (b) => post('/scheduled', b),
    list: () => get('/scheduled'),
    cancel: (id) => del(`/scheduled/${e(id)}`),
  },
  chats: {
    prefs: () => get('/chats/prefs'),
    setDirect: (peerId, patch) => put(`/chats/prefs/direct/${e(peerId)}`, patch),
    setGroup: (groupId, patch) => put(`/chats/prefs/group/${e(groupId)}`, patch),
  },
  reactions: {
    setDirect: (messageId, reaction) => put(`/reactions/direct/${e(messageId)}`, { reaction }),
    removeDirect: (messageId) => del(`/reactions/direct/${e(messageId)}`),
    setGroup: (messageId, reaction) => put(`/reactions/group/${e(messageId)}`, { reaction }),
    removeGroup: (messageId) => del(`/reactions/group/${e(messageId)}`),
    conversation: (peerId) => get(`/reactions/conversation/${e(peerId)}`),
    group: (groupId) => get(`/reactions/groups/${e(groupId)}`),
  },
  edits: {
    direct: (id, b) => put(`/edits/direct/${e(id)}`, b),
    group: (id, b) => put(`/edits/group/${e(id)}`, b),
  },
  pins: {
    setDirect: (messageId) => put(`/pins/direct/${e(messageId)}`),
    removeDirect: (messageId) => del(`/pins/direct/${e(messageId)}`),
    setGroup: (messageId) => put(`/pins/group/${e(messageId)}`),
    removeGroup: (messageId) => del(`/pins/group/${e(messageId)}`),
    conversation: (peerId) => get(`/pins/conversation/${e(peerId)}`),
    group: (groupId) => get(`/pins/groups/${e(groupId)}`),
  },
  starred: {
    list: (limit = 100) => get(`/starred${qs({ limit })}`),
    setDirect: (messageId) => put(`/starred/direct/${e(messageId)}`),
    removeDirect: (messageId) => del(`/starred/direct/${e(messageId)}`),
    setGroup: (messageId) => put(`/starred/group/${e(messageId)}`),
    removeGroup: (messageId) => del(`/starred/group/${e(messageId)}`),
  },
  polls: {
    create: (groupId, b) => post(`/polls/groups/${e(groupId)}`, b),
    list: (groupId, params) => get(`/polls/groups/${e(groupId)}${qs(params)}`),
    get: (id) => get(`/polls/${e(id)}`),
    vote: (id, option) => put(`/polls/${e(id)}/vote`, { option }),
    close: (id) => post(`/polls/${e(id)}/close`),
    remove: (id) => del(`/polls/${e(id)}`),
  },
  verifications: {
    list: () => get('/verifications'),
    get: (peerId) => get(`/verifications/${e(peerId)}`),
    set: (peerId, fingerprint) => put(`/verifications/${e(peerId)}`, { fingerprint }),
    remove: (peerId) => del(`/verifications/${e(peerId)}`),
  },
  calls: { iceServers: () => get('/calls/ice-servers') },
};

// File: client/src/lib/api.js
// End of file