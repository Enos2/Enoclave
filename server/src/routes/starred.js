// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/starred.js
// Purpose : HTTP API for starred (bookmarked) messages, auto-mounted at
//           /api/starred. Starring is PRIVATE: nobody else can see it or is
//           told. PUT /direct/:messageId and DELETE /direct/:messageId star or
//           unstar a direct message you took part in; PUT /group/:messageId and
//           DELETE /group/:messageId do the same for a group message you could
//           see. Starring something already starred is harmless; a message you
//           cannot see gives 404; the limit is 500 stars per user (409). GET /
//           ?limit= (1-200, default 100) lists your stars, newest first, as {
//           starred: [{ kind: 'direct' | 'group', starredAt, message }] } where
//           message is the normal message object INCLUDING its ciphertext. Every
//           change is pushed to ALL of your own devices as 'starred:updated' {
//           kind, messageId, starred } so they stay in sync. Stars vanish with
//           their message. Session required; rate limited; ids are UUIDs.
// =============================================================================
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { socialLimiter } from '../middleware/security.js';
import { isUuid, serializeMessage, serializeGroupMessage } from '../utils/serialize.js';
import { setStarred, listStarred, MAX_STARRED } from '../models/Starred.js';

const router = Router();
router.use(requireAuth, socialLimiter);

async function apply(req, res, next, kind, starred) {
  try {
    const { messageId } = req.params;
    if (!isUuid(messageId)) return res.status(400).json({ error: 'Invalid input' });
    const r = await setStarred({ kind, messageId, userId: req.user.id, starred });
    if (r.error === 'not_found') return res.status(404).json({ error: 'Not found' });
    if (r.error === 'limit') return res.status(409).json({ error: `You can star at most ${MAX_STARRED} messages` });
    if (r.changed) {
      req.app.get('io')?.to(`user:${req.user.id}`).emit('starred:updated', { kind, messageId, starred });
    }
    return res.json({ ok: true });
  } catch (err) {
    if (err?.code === '23503') return res.status(404).json({ error: 'Not found' }); // message vanished meanwhile
    return next(err);
  }
}

router.put('/direct/:messageId', (req, res, next) => apply(req, res, next, 'direct', true));
router.delete('/direct/:messageId', (req, res, next) => apply(req, res, next, 'direct', false));
router.put('/group/:messageId', (req, res, next) => apply(req, res, next, 'group', true));
router.delete('/group/:messageId', (req, res, next) => apply(req, res, next, 'group', false));

router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 200);
    const rows = await listStarred(req.user.id, limit);
    res.json({
      starred: rows.map((r) => ({
        kind: r.kind,
        starredAt: r.starred_at,
        message: r.kind === 'direct' ? serializeMessage(r) : serializeGroupMessage(r),
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;

// File: server/src/routes/starred.js
// End of file