// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/push.js
// Purpose : Turning push notifications on and off for THIS browser. It owns the
//           'push' slice: supported (this browser can do push here), permission
//           ('default' | 'granted' | 'denied'), subscribed (this browser has a
//           live subscription), serverEnabled (null until asked), busy, error and
//           message. refreshPushState reads all of that. enablePush must run from
//           a click: it asks for the browser permission FIRST, then asks the server
//           for its public key, subscribes this browser through the service worker
//           (if an old subscription was made with a different server key it is
//           replaced) and registers it with the server. disablePush unsubscribes
//           the browser and tells the server. sendTestPush asks the server to send a
//           test notification. syncPush runs on every (re)connect: when the browser
//           still has a subscription it registers it again for the CURRENT user and
//           session (the server then notifies whoever is logged in on this browser,
//           and the previous user on a shared computer stops getting them); if the
//           server's key changed it drops the useless old subscription. Everything
//           is quiet when push is not supported or not enabled on the server.
// =============================================================================
import { describeError } from '../lib/describe.js';
import { pushApi } from '../lib/api-push.js';
import { bytesEqual, urlBase64ToUint8Array } from '../lib/pushutil.js';
import { defineSlice, setState } from '../lib/store.js';

const detect = () =>
  typeof window !== 'undefined' &&
  window.isSecureContext &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

defineSlice('push', {
  supported: detect(),
  permission: detect() ? Notification.permission : 'default',
  subscribed: false,
  serverEnabled: null,
  busy: false,
  error: null,
  message: null,
});

const setPush = (patch) => setState((s) => ({ push: { ...s.push, ...patch } }));

let configPromise = null;
const loadConfig = () => {
  if (!configPromise) {
    configPromise = pushApi.config().catch((err) => {
      configPromise = null;
      throw err;
    });
  }
  return configPromise;
};

async function registration() {
  const ready = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => setTimeout(() => reject(new Error('The service worker did not start. Reload the page and try again.')), 10_000)),
  ]);
  return ready;
}

const sameKey = (sub, keyBytes) => sub.options?.applicationServerKey && bytesEqual(new Uint8Array(sub.options.applicationServerKey), keyBytes);

export async function refreshPushState() {
  if (!detect()) {
    setPush({ supported: false });
    return;
  }
  setPush({ supported: true, permission: Notification.permission, error: null });
  try {
    const [config, reg] = await Promise.all([loadConfig(), navigator.serviceWorker.getRegistration('/')]);
    const sub = await reg?.pushManager.getSubscription();
    setPush({ serverEnabled: config.enabled, subscribed: Boolean(sub) && Notification.permission === 'granted' });
  } catch (err) {
    setPush({ error: describeError(err) });
  }
}

export async function enablePush() {
  setPush({ busy: true, error: null, message: null });
  try {
    if (!detect()) throw new Error('This browser cannot show push notifications here.');
    const permission = await Notification.requestPermission();
    setPush({ permission });
    if (permission !== 'granted') {
      throw new Error(permission === 'denied' ? 'Notifications are blocked for this site. Allow them in your browser settings.' : 'Permission was not granted.');
    }
    const config = await loadConfig();
    if (!config.enabled) throw new Error('This server has not enabled push notifications.');

    const reg = await registration();
    const key = urlBase64ToUint8Array(config.publicKey);
    let sub = await reg.pushManager.getSubscription();
    if (sub && !sameKey(sub, key)) {
      await sub.unsubscribe();
      sub = null;
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await pushApi.subscribe(sub.toJSON());
    setPush({ subscribed: true, message: 'Notifications are on for this device.' });
  } catch (err) {
    setPush({ error: describeError(err) });
  } finally {
    setPush({ busy: false });
  }
}

export async function disablePush() {
  setPush({ busy: true, error: null, message: null });
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      const { endpoint } = sub;
      await sub.unsubscribe();
      await pushApi.unsubscribe(endpoint).catch(() => {});
    }
    setPush({ subscribed: false, message: 'Notifications are off for this device.' });
  } catch (err) {
    setPush({ error: describeError(err) });
  } finally {
    setPush({ busy: false });
  }
}

export async function sendTestPush() {
  setPush({ busy: true, error: null, message: null });
  try {
    await pushApi.test();
    setPush({ message: 'A test notification was sent. It should appear in a moment.' });
  } catch (err) {
    setPush({ error: describeError(err) });
  } finally {
    setPush({ busy: false });
  }
}

export async function syncPush() {
  if (!detect() || Notification.permission !== 'granted') return;
  const config = await loadConfig();
  if (!config.enabled) return;
  const reg = await navigator.serviceWorker.getRegistration('/');
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  if (!sameKey(sub, urlBase64ToUint8Array(config.publicKey))) {
    await sub.unsubscribe();
    setPush({ subscribed: false });
    return;
  }
  await pushApi.subscribe(sub.toJSON());
  setPush({ subscribed: true });
}

// File: client/src/actions/push.js
// End of file