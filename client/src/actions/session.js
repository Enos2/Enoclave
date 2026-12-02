// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/session.js
// Purpose : The login lifecycle. boot() runs once on load: opens the keystore,
//           asks the server who is logged in (GET /auth/me) and continues with
//           afterAuth. register() generates the key pair FIRST (its public half
//           is part of the sign-up request), creates the account and saves the
//           key under the new user id. login() takes the optional second factor
//           ({ code } or { recoveryCode }); the login screen retries with it
//           when the server answers { twoFactorRequired: true }.
//           afterAuth decides whether THIS device can decrypt for the account:
//           (a) a saved key matching the server's public key -> ready;
//           (b) no saved key and the passphrase is at hand (a fresh login) -> a
//               new key is created and sent to the server, making this device
//               the active one; without the passphrase (a restored session) ->
//               the 'missing' key screen asks for it;
//           (c) a saved key that differs from the server's (another device took
//               over) -> the 'replaced' key screen offers to make this device
//               active again. resolveKeyConflict performs (b)/(c) with the
//               passphrase. Note the model: the server stores ONE public key per
//           account, so only one device at a time can decrypt new messages.
//           enterApp starts realtime (event handlers are registered exactly once)
//           and loads the conversation list. logout optionally erases all keys
//           from this browser.
// =============================================================================
import { api, ApiError } from '../lib/api.js';
import { fingerprintOf } from '../lib/crypto.js';
import { commitIdentity, loadIdentity, newIdentity } from '../lib/keys.js';
import { initKeystore } from '../lib/keystore.js';
import { eventRegistrars } from '../lib/registry.js';
import { connectSocket, onSocket } from '../lib/socket.js';
import { getState, setState } from '../lib/store.js';
import { loadConversations } from './direct.js';
import { eraseLocalKeys, signOutLocal } from './signout.js';

let booted = false;
let realtimeStarted = false;

function startRealtime() {
  if (!realtimeStarted) {
    realtimeStarted = true;
    for (const register of eventRegistrars) register({ on: onSocket });
  }
  connectSocket();
}

async function enterApp(me) {
  setState({ phase: 'ready', me, conflict: null, notice: null });
  startRealtime();
  try {
    await loadConversations();
  } catch (err) {
    setState({ notice: err.message });
  }
}

async function afterAuth(user, password) {
  const me = { id: user.id, username: user.username, isAdmin: Boolean(user.isAdmin) };
  const local = await loadIdentity(user.id);

  if (!local) {
    if (!password) {
      setState({ phase: 'keyConflict', me, conflict: 'missing' });
      return;
    }
    try {
      const fresh = await newIdentity();
      await api.users.rotateKey(fresh.publicJwk, password);
      await commitIdentity(user.id, fresh);
    } catch (err) {
      setState({ phase: 'keyConflict', me, conflict: 'missing', notice: err.message });
      return;
    }
  } else if (local.fp !== (await fingerprintOf(user.publicKey))) {
    setState({ phase: 'keyConflict', me, conflict: 'replaced' });
    return;
  }
  await enterApp(me);
}

export async function boot() {
  if (booted) return;
  booted = true;
  await initKeystore();
  try {
    const { user } = await api.auth.me();
    await afterAuth(user, null);
  } catch (err) {
    setState({ phase: 'signedOut', notice: err instanceof ApiError && err.status === 401 ? null : err.message });
  }
}

export async function register(username, password) {
  const fresh = await newIdentity();
  const { user } = await api.auth.register({ username, password, publicKey: fresh.publicJwk });
  await commitIdentity(user.id, fresh);
  await afterAuth(user, password);
}

export async function login(username, password, second = {}) {
  const { user } = await api.auth.login({ username, password, ...second });
  await afterAuth(user, password);
}

export async function resolveKeyConflict(password) {
  const { me, conflict } = getState();
  if (conflict === 'replaced') {
    const local = await loadIdentity(me.id);
    await api.users.rotateKey(local.publicJwk, password);
  } else {
    const fresh = await newIdentity();
    await api.users.rotateKey(fresh.publicJwk, password);
    await commitIdentity(me.id, fresh);
  }
  await enterApp(me);
}

export async function logout({ erase = false } = {}) {
  try {
    await api.auth.logout();
  } catch {
    /* the cookie may already be invalid */
  }
  if (erase) await eraseLocalKeys();
  signOutLocal(null);
}

// File: client/src/actions/session.js
// End of file