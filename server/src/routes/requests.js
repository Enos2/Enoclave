// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/requests.js
// Purpose : HTTP API for the recipient's side of message requests,
//           auto-mounted at /api/requests. When your privacy setting is
//           'requests', a stranger's first (up to 3) messages are delivered but
//           wait here. GET / lists pending requests: { requests: [{ senderId,
//           username, messageCount, firstAt, lastAt }] }. POST /:senderId/accept
//           accepts the sender (they can then message freely and call you;
//           idempotent). POST /:senderId/decline declines a pending request: the
//           sender's waiting messages are DELETED from the server and further
//           messages from them are silently dropped; the sender is not told. To
//           also stop them for good, block them with /api/blocks. Both actions
//           are pushed to ALL of your own devices as 'request:updated' { from,
//           state: 'accepted' | 'declined' } so they stay in sync. A new request
//           is announced to your devices by the realtime event 'request:new' {
//           from, at } (see socket/handlers/messages.js). Unknown or non-pending
//           senders give 404. Session required; rate limited; ids are UUIDs.
// =============================================================================
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { socialLimiter } from '../middleware/security.js';
import { isUuid } from '../utils/serialize.js';
import { listRequests, acceptRequest, declineRequest } from '../models/Requests.js';

const router = Router();
router.use(requireAuth, socialLimiter);

router.get('/', async (req, res, next) => {
  try {
    const rows = await listRequests(req.user.id);
    res.json({
      requests: rows.map((r) => ({
        senderId: r.sender_id,
        username: r.username,
        messageCount: r.message_count,
        firstAt: r.created_at,
        lastAt: r.updated_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:senderId/accept', async (req, res, next) => {
  try {
    const { senderId } = req.params;
    if (!isUuid(senderId)) return res.status(400).json({ error: 'Invalid input' });
    if (!(await acceptRequest(req.user.id, senderId))) return res.status(404).json({ error: 'Not found' });
    req.app.get('io')?.to(`user:${req.user.id}`).emit('request:updated', { from: senderId, state: 'accepted' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.post('/:senderId/decline', async (req, res, next) => {
  try {
    const { senderId } = req.params;
    if (!isUuid(senderId)) return res.status(400).json({ error: 'Invalid input' });
    const r = await declineRequest(req.user.id, senderId);
    if (!r) return res.status(404).json({ error: 'Not found' });
    req.app.get('io')?.to(`user:${req.user.id}`).emit('request:updated', { from: senderId, state: 'declined' });
    return res.json({ ok: true, deletedMessages: r.deleted });
  } catch (err) {
    return next(err);
  }
});

export default router;

// File: server/src/routes/requests.js
// End of file