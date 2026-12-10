// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/scripts/make-vapid.mjs
// Purpose : Creates the server's push-notification identity (a VAPID key pair)
//           and appends it to server/.env:
//             npm run vapid -- mailto:you@example.com
//           The contact (a mailto: address or an https:// address) is required: it
//           is sent to the browsers' push services so they can reach the operator
//           if the server misbehaves; use a real address (Apple's push service may
//           reject placeholder addresses). The keys are made with Node's own crypto
//           (src/utils/vapid.js), so this works whatever version of the web-push
//           package is installed. It refuses to run when VAPID keys already exist,
//           because new keys would silently invalidate every notification
//           subscription already made (remove the three VAPID_ lines from .env
//           first if you really want new ones). The PRIVATE key is written to .env
//           only and is never printed; the public key (safe to share) is printed.
//           Never commit .env.
// =============================================================================
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateVapidKeys, isVapidSubject } from '../src/utils/vapid.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = path.join(ROOT, '.env');

const subject = process.argv.slice(2).find((a) => isVapidSubject(a));
if (!subject) {
  console.error('Usage: npm run vapid -- mailto:you@example.com');
  process.exit(1);
}

const current = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : '';
if (/^VAPID_PUBLIC_KEY=/m.test(current)) {
  console.error('VAPID keys already exist in .env. New keys would invalidate every existing subscription.');
  console.error('Remove the VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT lines first if you really want new ones.');
  process.exit(1);
}

const keys = generateVapidKeys();
const lead = current && !current.endsWith('\n') ? '\n' : '';
appendFileSync(ENV_FILE, `${lead}VAPID_PUBLIC_KEY=${keys.publicKey}\nVAPID_PRIVATE_KEY=${keys.privateKey}\nVAPID_SUBJECT=${subject}\n`);
console.log('Done. The keys were added to .env (the private key stays there).');
console.log('Public key (safe to share):', keys.publicKey);
console.log('Restart the server; its log should say "push notifications are on".');

// File: server/scripts/make-vapid.mjs
// End of file