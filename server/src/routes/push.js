// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/push.js
// Purpose : HTTP API for push notifications, auto-mounted at /api/push. Every
//           route needs a session and is rate limited. GET /config returns {
//           enabled, publicKey }: the VAPID public key the browser needs to
//           subscribe (publicKey is null when the server has push switched off).
//           PUT /subscription stores the browser's PushSubscription (the object
//           its toJSON() produces: { endpoint, expirationTime?, keys: { p256dh,
//           auth } }) for the current user and session: strict schema (unknown
//           fields, malformed keys or an address longer than 1000 characters are
//           400), the address must belong to a known browser push service (see
//           utils/pushConfig.js - anything else is 400, which protects the server
//           from being aimed at internal addresses), 503 when push is off; sending
//           the same subscription again is harmless, and a browser that was
//           registered by someone else moves to the current user. DELETE
//           /subscription { endpoint } removes the caller's subscription (always
//           answers ok, so it cannot be used to probe addresses). GET
//           /subscriptions lists the caller's devices as { id, host, createdAt }
//           (the host of the push service only, never the full address). POST
//           /test sends a "notifications are working" push to the caller's devices
//           (404 when none is registered). In TEST_MODE only (never in
//           production) GET /test-outbox shows what would have been sent, for the
//           automated tests.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { listSubscriptions, removeSubscription, saveSubscription } from '../models/Push.js';
import { getPushConfig, isAllowedEndpoint } from '../utils/pushConfig.js';
import { dispatch } from '../utils/pushDispatch.js';
import { outbox } from '../utils/pushSender.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const NOT_CONFIGURED = { error: 'Push notifications are not enabled on this server' };

const subscribeSchema = z
  .object({
    endpoint: z.string().max(1000),
    expirationTime: z.number().nullable().optional(),
    keys: z
      .object({
        p256dh: z.string().regex(/^[A-Za-z0-9_-]{87}$/),
        auth: z.string().regex(/^[A-Za-z0-9_-]{22}$/),
      })
      .strict(),
  })
  .strict();

const unsubscribeSchema = z.object({ endpoint: z.string().max(1000) }).strict();

router.get('/config', async (req, res, next) => {
  try {
    const cfg = await getPushConfig();
    res.json({ enabled: Boolean(cfg.enabled), publicKey: cfg.enabled ? cfg.publicKey : null });
  } catch (err) {
    next(err);
  }
});

router.get('/subscriptions', async (req, res, next) => {
  try {
    const rows = await listSubscriptions(req.user.id);
    res.json({
      subscriptions: rows.map((r) => ({ id: r.id, host: new URL(r.endpoint).hostname, createdAt: r.created_at })),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/subscription', validate(subscribeSchema), async (req, res, next) => {
  try {
    if (!(await getPushConfig()).enabled) return res.status(503).json(NOT_CONFIGURED);
    const { endpoint, keys } = req.body;
    if (!isAllowedEndpoint(endpoint)) return res.status(400).json({ error: 'Invalid input' });
    await saveSubscription({
      userId: req.user.id,
      sessionId: req.user.session_id,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/subscription', validate(unsubscribeSchema), async (req, res, next) => {
  try {
    await removeSubscription(req.user.id, req.body.endpoint);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/test', async (req, res, next) => {
  try {
    if (!(await getPushConfig()).enabled) return res.status(503).json(NOT_CONFIGURED);
    const sent = await dispatch([{ userId: req.user.id, type: 'test', chat: null }]);
    if (!sent) return res.status(404).json({ error: 'No device of yours is registered for notifications' });
    return res.json({ ok: true, sent });
  } catch (err) {
    return next(err);
  }
});

if (env.testMode) {
  router.get('/test-outbox', (req, res) => res.json({ entries: outbox }));
}

export default router;

// File: server/src/routes/push.js
// End of file