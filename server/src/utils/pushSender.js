// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/pushSender.js
// Purpose : Sends ONE push message to ONE subscription and reports what
//           happened: 'ok', 'gone' (the push service says the subscription no
//           longer exists - HTTP 404/410 - so the caller deletes it) or 'failed'
//           (anything else; counted by the caller). The payload is the tiny JSON
//           { v: 1, type, chat? } and nothing else; the web-push library encrypts
//           it for the browser (RFC 8291), so the push service cannot read even
//           that. The VAPID identity is passed WITH EVERY REQUEST (vapidDetails),
//           so no global library state is needed and the code works with the
//           library's old and new module layouts (utils/pushConfig.js
//           loadWebPush). Delivery options by type: a CALL is urgent and expires
//           after 30 seconds (an old ring is useless); a message or group message
//           expires after one day and carries a "topic" (a short hash of the chat),
//           so a newer notification replaces a still-undelivered older one of the
//           same chat; a test lives 60 seconds. The request has a 10-second timeout
//           and redirects are not followed (the underlying HTTPS client never
//           does). In TEST_MODE (refused in production) NOTHING is sent: each push
//           is recorded in a small in-memory outbox (last 200, numbered) that the
//           test-only route of routes/push.js can show, which is how the automated
//           tests see what would be sent.
// =============================================================================
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { logger } from './logger.js';
import { getPushConfig, loadWebPush } from './pushConfig.js';

export const outbox = [];
let counter = 0;

const OPTIONS = {
  call: { TTL: 30, urgency: 'high' },
  message: { TTL: 86_400, urgency: 'normal' },
  group: { TTL: 86_400, urgency: 'normal' },
  test: { TTL: 60, urgency: 'normal' },
};

const topicOf = (chat) => crypto.createHash('sha256').update(chat).digest('base64url').slice(0, 22);

export async function sendPush(sub, payload) {
  if (env.testMode) {
    counter += 1;
    outbox.push({ n: counter, userId: sub.user_id, type: payload.type, chat: payload.chat ?? null, body: JSON.stringify(payload) });
    if (outbox.length > 200) outbox.shift();
    return 'ok';
  }

  const cfg = await getPushConfig();
  if (!cfg.enabled) return 'failed';
  const lib = await loadWebPush();
  if (!lib) return 'failed';

  const options = {
    ...OPTIONS[payload.type],
    timeout: 10_000,
    vapidDetails: { subject: cfg.subject, publicKey: cfg.publicKey, privateKey: cfg.privateKey },
  };
  if (payload.chat && payload.type !== 'call') options.topic = topicOf(payload.chat);
  try {
    await lib.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload), options);
    return 'ok';
  } catch (err) {
    if (err.statusCode === 404 || err.statusCode === 410) return 'gone';
    logger.warn('push delivery failed', { status: err.statusCode ?? null });
    return 'failed';
  }
}

// File: server/src/utils/pushSender.js
// End of file