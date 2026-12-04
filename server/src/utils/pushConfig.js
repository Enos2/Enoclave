// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushConfig.js
// Purpose : Configuration and safety rules for web push. VAPID KEYS (the
//           server's identity towards the browsers' push services) come from
//           OPTIONAL environment variables VAPID_PUBLIC_KEY (87 characters),
//           VAPID_PRIVATE_KEY (43) and VAPID_SUBJECT (mailto: or https://).
//           Create them with "npm run vapid -- mailto:you@example.com". Without
//           them, or without the web-push package, push is simply OFF and the
//           reason is logged; malformed settings also turn it off. In TEST_MODE
//           (never allowed in production) throw-away keys are generated so the
//           tests need no configuration. getPushConfig() resolves once and caches
//           { enabled, publicKey, webpush }. ENDPOINT SAFETY: the server will
//           send HTTP requests to whatever address a client registers, so
//           registering an arbitrary address would let an attacker make the
//           server call internal services (SSRF). isAllowedEndpoint therefore
//           accepts only https addresses without credentials, on the default
//           port, with a path, whose host belongs to a known browser push service
//           (fcm.googleapis.com, updates.push.services.mozilla.com,
//           web.push.apple.com and *.push.apple.com, *.notify.windows.com) -
//           matched on the WHOLE host name, so look-alikes such as
//           fcm.googleapis.com.evil.example are refused. Operators can add hosts
//           (exact or "*.suffix") with PUSH_ALLOWED_HOSTS; malformed entries are
//           ignored.
// =============================================================================
import { env } from '../config/env.js';
import { logger } from './logger.js';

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

let cached = null;

async function build() {
  let webpush;
  try {
    webpush = (await import('web-push')).default;
  } catch {
    logger.warn('push notifications are off: the web-push package is not installed (run: npm install web-push)');
    return { enabled: false };
  }

  let publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  let privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  let subject = process.env.VAPID_SUBJECT?.trim();
  if (!publicKey && !privateKey && env.testMode) {
    ({ publicKey, privateKey } = webpush.generateVAPIDKeys());
    subject = 'mailto:tests@example.invalid';
  }
  if (!publicKey || !privateKey || !subject) {
    logger.info('push notifications are off (VAPID keys are not configured; see docs/HOSTING.md)');
    return { enabled: false };
  }
  if (!/^[A-Za-z0-9_-]{87}$/.test(publicKey) || !/^[A-Za-z0-9_-]{43}$/.test(privateKey) || !/^(mailto:|https:\/\/)/.test(subject)) {
    logger.warn('push notifications are off: the VAPID settings are malformed');
    return { enabled: false };
  }
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return { enabled: true, publicKey, webpush };
}

export function getPushConfig() {
  if (!cached) cached = build();
  return cached;
}

// File: server/src/utils/pushConfig.js
// End of file