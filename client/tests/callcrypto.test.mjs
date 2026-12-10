// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/tests/callcrypto.test.mjs
// Purpose : Automated tests for lib/callcrypto.js, run in Node:  npm test
//           They prove the properties that protect call setup: an SDP packed by
//           Alice is read by Bob and by nobody else (a third person, a wrong peer
//           and tampered data get null); the packed form is "<iv>.<ciphertext>",
//           so it fits the server's size rules (a 10,000-character SDP stays under
//           the 20,000-character field, a candidate under 2,000); garbage such as a
//           missing dot, an extra dot or a non-string is rejected without an
//           error; decrypted candidates are validated strictly (types, lengths,
//           ranges) and only valid ones are accepted; SDP sanity checks refuse
//           anything that does not start with "v=0" or is over 20,000 characters.
// =============================================================================
import assert from 'node:assert/strict';
import test from 'node:test';
import { generateIdentity } from '../src/lib/crypto.js';
import { commitIdentity } from '../src/lib/keys.js';
import { looksLikeSdp, packText, parseCandidate, unpackText } from '../src/lib/callcrypto.js';

const sdp = (n) => `v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\n${'a=fingerprint:sha-256 AA:BB:CC:DD\r\n'.repeat(n)}`;

test('setup data is readable only by the other person', async () => {
  const alice = await generateIdentity();
  const bob = await generateIdentity();
  const eve = await generateIdentity();
  const asBob = { id: 'bob', publicKey: bob.publicJwk };
  const asAlice = { id: 'alice', publicKey: alice.publicJwk };
  const asEve = { id: 'eve', publicKey: eve.publicJwk };

  await commitIdentity('alice', alice);
  const packed = await packText(asBob, sdp(3));
  assert.match(packed, /^[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+$/);
  assert.equal(packed.split('.').length, 2);

  await commitIdentity('bob', bob);
  assert.equal(await unpackText(asAlice, packed), sdp(3));
  assert.equal(await unpackText(asEve, packed), null); // wrong peer: wrong key

  await commitIdentity('eve', eve);
  assert.equal(await unpackText(asAlice, packed), null); // a third person cannot read it
  assert.equal(await unpackText(asBob, packed), null);

  await commitIdentity('bob', bob);
  const flipped = `${packed.slice(0, -4)}${packed.endsWith('AAAA') ? 'BBBB' : 'AAAA'}`;
  assert.equal(await unpackText(asAlice, flipped), null); // tampering is detected
});

test('packed data fits the server limits', async () => {
  const alice = await generateIdentity();
  const bob = await generateIdentity();
  await commitIdentity('alice', alice);
  const asBob = { id: 'bob', publicKey: bob.publicJwk };

  const description = sdp(300);
  assert.ok(description.length > 9000 && description.length < 20_000, `the test SDP has ${description.length} characters`);
  const big = await packText(asBob, description);
  assert.ok(big.length <= 20_000, `a ${description.length}-character SDP packs to ${big.length}`);

  const candidate = JSON.stringify({ candidate: `candidate:1 1 udp 2122260223 192.168.1.2 54400 typ host ${'x'.repeat(100)}`, sdpMid: '0', sdpMLineIndex: 0, usernameFragment: 'abcd' });
  assert.ok((await packText(asBob, candidate)).length <= 2000);
});

test('garbage is rejected without throwing', async () => {
  const bob = await generateIdentity();
  await commitIdentity('alice', await generateIdentity());
  const asBob = { id: 'bob', publicKey: bob.publicJwk };
  for (const bad of ['', 'nodot', 'a.b.c', '.', 'a.', '.b', 'AAAA.BBBB', null, undefined, 42, {}]) {
    assert.equal(await unpackText(asBob, bad), null, `input ${JSON.stringify(bad)}`);
  }
});

test('candidates and descriptions are validated strictly', () => {
  const ok = parseCandidate(JSON.stringify({ candidate: 'candidate:1 1 udp 1 1.2.3.4 5 typ host', sdpMid: '0', sdpMLineIndex: 0, usernameFragment: 'ab' }));
  assert.deepEqual(ok, { candidate: 'candidate:1 1 udp 1 1.2.3.4 5 typ host', sdpMid: '0', sdpMLineIndex: 0, usernameFragment: 'ab' });
  assert.deepEqual(parseCandidate(JSON.stringify({ candidate: 'x' })), { candidate: 'x', sdpMid: null, sdpMLineIndex: null, usernameFragment: undefined });

  const bad = [
    'not json',
    'null',
    JSON.stringify({}),
    JSON.stringify({ candidate: 5 }),
    JSON.stringify({ candidate: 'x'.repeat(2001) }),
    JSON.stringify({ candidate: 'x', sdpMid: 7 }),
    JSON.stringify({ candidate: 'x', sdpMid: 'm'.repeat(101) }),
    JSON.stringify({ candidate: 'x', sdpMLineIndex: -1 }),
    JSON.stringify({ candidate: 'x', sdpMLineIndex: 256 }),
    JSON.stringify({ candidate: 'x', sdpMLineIndex: 1.5 }),
    JSON.stringify({ candidate: 'x', usernameFragment: 3 }),
  ];
  for (const b of bad) assert.equal(parseCandidate(b), null, b);

  assert.equal(looksLikeSdp('v=0\r\ns=-'), true);
  assert.equal(looksLikeSdp('hello'), false);
  assert.equal(looksLikeSdp(null), false);
  assert.equal(looksLikeSdp(`v=0${'a'.repeat(20_000)}`), false);
});

// File: client/tests/callcrypto.test.mjs
// End of file