// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/pwa.test.mjs
// Purpose : Automated tests for the installable-app and notification logic, run
//           in Node:  npm test
//           lib/pushutil.js: the server's URL-safe base64 key converts to the right
//           bytes (with and without padding), byte arrays compare correctly, and
//           the address sent by a clicked notification is followed only when it is
//           a plain in-app address. public/sw-push.js (loaded exactly as the
//           service worker loads it): notification text is fixed per type and
//           never taken from the payload, anything unexpected becomes a plain "New
//           message", chat ids are used only when they are UUIDs, addresses are
//           built correctly for chats, groups, calls and tests, tags group
//           notifications per chat, and safeUrl turns every outside, script or
//           traversal address into "/#/".
// =============================================================================
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { bytesEqual, safeOpenPath, urlBase64ToUint8Array } from '../src/lib/pushutil.js';

const scope = {};
vm.runInNewContext(readFileSync(new URL('../public/sw-push.js', import.meta.url), 'utf8'), { self: scope });
const { describe, safeUrl } = scope.EnoclavePush;
const plain = (value) => JSON.parse(JSON.stringify(value));
const ID = '3f2b8c1e-5a4d-4e6f-8a9b-0c1d2e3f4a5b';

test('the VAPID key converts from URL-safe base64', () => {
  assert.deepEqual([...urlBase64ToUint8Array('-_--')], [251, 255, 190]);
  assert.deepEqual([...urlBase64ToUint8Array('AQI')], [1, 2]);
  assert.deepEqual([...urlBase64ToUint8Array('AQI=')], [1, 2]);
  assert.equal(urlBase64ToUint8Array('A'.repeat(86) + 'Q').length, 65);
});

test('byte arrays compare correctly', () => {
  assert.equal(bytesEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3])), true);
  assert.equal(bytesEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4])), false);
  assert.equal(bytesEqual(new Uint8Array([1]), new Uint8Array([1, 2])), false);
  assert.equal(bytesEqual(null, new Uint8Array([1])), false);
});

test('only plain in-app addresses are followed', () => {
  assert.equal(safeOpenPath(`/#/chat/${ID}`), `/chat/${ID}`);
  assert.equal(safeOpenPath('/#/'), '/');
  for (const bad of ['https://evil.example/', '//evil.example', 'javascript:alert(1)', '/#/chat/../x', '/chat/x', '', null, undefined, 42, `/#/${'a'.repeat(200)}`]) {
    assert.equal(safeOpenPath(bad), null, String(bad));
  }
});

test('notification text is fixed per type and built from safe values', () => {
  assert.deepEqual(plain(describe({ v: 1, type: 'message', chat: ID })), {
    type: 'message', title: 'Enoclave', body: 'New message', tag: `chat-${ID}`, url: `/#/chat/${ID}`, urgent: false,
  });
  assert.deepEqual(plain(describe({ type: 'group', chat: ID.toUpperCase() })), {
    type: 'group', title: 'Enoclave', body: 'New group message', tag: `chat-${ID}`, url: `/#/group/${ID}`, urgent: false,
  });
  assert.deepEqual(plain(describe({ type: 'call', chat: ID })), {
    type: 'call', title: 'Enoclave', body: 'Incoming call', tag: 'call', url: `/#/chat/${ID}`, urgent: true,
  });
  assert.deepEqual(plain(describe({ type: 'test' })), {
    type: 'test', title: 'Enoclave', body: 'Notifications are working', tag: 'test', url: '/#/', urgent: false,
  });
});

test('anything unexpected falls back safely', () => {
  for (const bad of [null, undefined, 'text', 42, [], {}, { type: 'toString' }, { type: '__proto__' }, { type: '<script>' }]) {
    const n = plain(describe(bad));
    assert.equal(n.type, 'message');
    assert.equal(n.body, 'New message');
    assert.equal(n.url, '/#/');
  }
  assert.equal(describe({ type: 'message', chat: 'not-a-uuid' }).url, '/#/');
  assert.equal(describe({ type: 'message', body: 'secret text', title: 'x' }).body, 'New message');

  for (const bad of ['https://evil.example/', '//evil.example', 'javascript:alert(1)', '/#/chat/../x', '/chat/x', '', null, undefined]) {
    assert.equal(safeUrl(bad), '/#/', String(bad));
  }
  assert.equal(safeUrl(`/#/chat/${ID}`), `/#/chat/${ID}`);
});

// File: client/tests/pwa.test.mjs
// End of file