// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/tests/day15b.mjs
// Purpose : Tests of the push identity generator (src/utils/vapid.js), pure and
//           needing no server: every generated public key is 87 URL-safe
//           characters that decode to the 65-byte uncompressed P-256 point (first
//           byte 0x04), every private key is 43 characters that decode to exactly
//           32 bytes (300 keys are generated to catch the rare short private key
//           that must be padded), the public key really belongs to the private key
//           (Node derives the same public key from the private one), two
//           generations never repeat, and the validators accept real values and
//           refuse malformed ones (wrong length, characters outside the alphabet,
//           subjects without mailto: or https://). Run it with:
//           npm test -- day15b.mjs
// =============================================================================
import crypto from 'node:crypto';
import { generateVapidKeys, isVapidPrivateKey, isVapidPublicKey, isVapidSubject } from '../src/utils/vapid.js';

let passed = 0;
let failed = 0;

const check = (label, actual, expected) => {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    passed += 1;
    console.log(`\x1b[32mPASS\x1b[0m  ${label}`);
  } else {
    failed += 1;
    console.log(`\x1b[31mFAIL\x1b[0m  ${label} (got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)})`);
  }
};

console.log('\n-- VAPID keys --');
{
  const keys = Array.from({ length: 300 }, () => generateVapidKeys());
  check('every public key is 87 valid characters', keys.every((k) => isVapidPublicKey(k.publicKey)), true);
  check('every private key is 43 valid characters', keys.every((k) => isVapidPrivateKey(k.privateKey)), true);
  check(
    'every public key is a 65-byte uncompressed point',
    keys.every((k) => {
      const bytes = Buffer.from(k.publicKey, 'base64url');
      return bytes.length === 65 && bytes[0] === 4;
    }),
    true
  );
  check('every private key is exactly 32 bytes', keys.every((k) => Buffer.from(k.privateKey, 'base64url').length === 32), true);

  const sample = keys[0];
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.setPrivateKey(Buffer.from(sample.privateKey, 'base64url'));
  check('the public key belongs to the private key', ecdh.getPublicKey().toString('base64url'), sample.publicKey);
  check('two generations never repeat', new Set(keys.map((k) => k.publicKey)).size, 300);
}

console.log('\n-- Validators --');
{
  check('real keys are accepted', [isVapidPublicKey('A'.repeat(87)), isVapidPrivateKey('A'.repeat(43))], [true, true]);
  check(
    'wrong lengths and characters are refused',
    [isVapidPublicKey('A'.repeat(86)), isVapidPublicKey(`${'A'.repeat(86)}=`), isVapidPrivateKey('A'.repeat(44)), isVapidPrivateKey(`${'A'.repeat(42)}+`), isVapidPublicKey(null), isVapidPrivateKey(42)],
    [false, false, false, false, false, false]
  );
  check(
    'good subjects are accepted',
    ['mailto:ops@example.com', 'https://example.com/contact'].map(isVapidSubject),
    [true, true]
  );
  check(
    'bad subjects are refused',
    ['ops@example.com', 'mailto:', 'mailto:nobody', 'http://example.com', 'https://', 'javascript:alert(1)', '', null].map(isVapidSubject),
    [false, false, false, false, false, false, false, false]
  );
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// File: server/tests/day15b.mjs
// End of file