// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushConfig.js
// Purpose : Configuration and safety rules for web push. VAPID KEYS (the
//           server's identity towards the browsers' push services) come from
//           OPTIONAL environment variables VAPID_PUBLIC_KEY (87 characters),
//           VAPID_PRIVATE_KEY (43) and VAPID_SUBJECT (mailto: or https://).
//           Create them with "npm run vapid -- mailto:you@example.com". Without
//           them push is simply OFF and the reason is logged; malformed settings
//           also turn it off. In TEST_MODE (never allowed in production)
//           throw-away keys are generated and the web-push package is not needed at
//           all, because nothing is really sent. getPushConfig() resolves once to
//           { enabled, publicKey, privateKey, subject } and NEVER rejects: any
//           unexpected error becomes "push is off" plus a log line (a rejected,
//           cached promise once turned every push route into a 500).
//           loadWebPush() loads the web-push package lazily, accepting both the
//           old CommonJS shape (module.exports = the library) and the newer ES
//           module shape (named exports): it looks for the object that has a
//           sendNotification function, and logs the exports it did find if none
//           does. In production, push is only switched on when that library is
//           usable. ENDPOINT SAFETY: the server will send HTTP requests to
//           whatever address a client registers, so registering an arbitrary
//           address would let an attacker make the server call internal services
//           (SSRF). isAllowedEndpoint therefore accepts only https addresses
//           without credentials, on the default port, with a path, whose host
//           belongs to a known browser push service (fcm.googleapis.com,
//           updates.push.services.mozilla.com, web.push.apple.com and
//           *.push.apple.com, *.notify.windows.com) - matched on the WHOLE host
//           name, so look-alikes such as fcm.googleapis.com.evil.example are
//           refused. Operators can add hosts (exact or "*.suffix") with
//           PUSH_ALLOWED_HOSTS; malformed entries are ignored.
// =============================================================================
import { env } from '../config/env.js';
import { logger } from './logger.js';
import { generateVapidKeys, isVapidPrivateKey, isVapidPublicKey, isVapidSubject } from './vapid.js';

const DEFAULT_HOSTS = [
  'fcm.googleapis.com',
  'updates.push.services.mozilla.com',
  'web.push.apple.com',
  '*.push.apple.com',
  '*.notify.windows.com',
];
const HOST_PATTERN = /^(\*\.)?[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

export function allowedHosts(extra = process.env.PUSH_ALLOWED_HOSTS) {
  const more = String(extra ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => HOST_PATTERN.test(s));
  return [...DEFAULT_HOSTS, ...more];
}

export function hostAllowed(hostname, patterns) {
  return patterns.some((p) => (p.startsWith('*.') ? hostname.endsWith(p.slice(1)) && hostname.length > p.length - 1 : hostname === p));
}

export function isAllowedEndpoint(raw, patterns = allowedHosts()) {
  if (typeof raw !== 'string' || raw.length > 1000) return false;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  if (url.port && url.port !== '443') return false;
  if (url.pathname.length < 2) return false;
  return hostAllowed(url.hostname.toLowerCase(), patterns);
}

let webpushPromise = null;

export function loadWebPush() {
  if (!webpushPromise) {
    webpushPromise = (async () => {
      try {
        const mod = await import('web-push');
        const lib = [mod.default, mod].find((candidate) => candidate && typeof candidate.sendNotification === 'function');
        if (!lib) {
          logger.error('the web-push package has an unexpected shape', { exports: Object.keys(mod) });
          return null;
        }
        return lib;
      } catch (err) {
        logger.warn('the web-push package could not be loaded (run: npm install web-push)', { err });
        return null;
      }
    })();
  }
  return webpushPromise;
}

let cached = null;

async function build() {
  let publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  let privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  let subject = process.env.VAPID_SUBJECT?.trim();

  if (!publicKey && !privateKey && env.testMode) {
    ({ publicKey, privateKey } = generateVapidKeys());
    subject = 'mailto:tests@example.invalid';
  }
  if (!publicKey || !privateKey || !subject) {
    logger.info('push notifications are off (VAPID keys are not configured; see docs/HOSTING.md)');
    return { enabled: false };
  }
  if (!isVapidPublicKey(publicKey) || !isVapidPrivateKey(privateKey) || !isVapidSubject(subject)) {
    logger.warn('push notifications are off: the VAPID settings are malformed');
    return { enabled: false };
  }
  if (!env.testMode && !(await loadWebPush())) {
    logger.warn('push notifications are off: the web-push package is not usable');
    return { enabled: false };
  }
  return { enabled: true, publicKey, privateKey, subject };
}

export function getPushConfig() {
  if (!cached) {
    cached = build().catch((err) => {
      logger.error('push configuration failed', { err });
      return { enabled: false };
    });
  }
  return cached;
}

// File: server/src/utils/pushConfig.js
// End of file