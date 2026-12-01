// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/group-settings.js
// Purpose : HTTP API for group settings, auto-mounted at /api/group-settings.
//           GET /:groupId returns { settings: { announcementOnly } } to any
//           member (404 for non-members). PUT /:groupId { announcementOnly:
//           boolean } switches announcement-only mode (group ADMINS only: 403
//           for ordinary members, 404 for non-members). In an announcement-only
//           group only admins can post messages (the socket answers "Only admins
//           can post in this group.") and create polls (403); members can still
//           read, react, vote, star and pin where allowed. The change is pushed
//           to every member as 'group:updated' { groupId, type:
//           'settings_changed', announcementOnly } so clients can switch the
//           composer off for non-admins at once. The body uses a strict zod
//           schema. Session required; rate limited; ids are UUIDs.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { isUuid } from '../utils/serialize.js';
import { notifyGroup } from '../utils/realtime.js';
import { getGroupSettings, setAnnouncementOnly } from '../models/GroupSettings.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const putSchema = z.object({ announcementOnly: z.boolean() }).strict();

router.get('/:groupId', async (req, res, next) => {
  try {
    const { groupId } = req.params;
    if (!isUuid(groupId)) return res.status(400).json({ error: 'Invalid input' });
    const s = await getGroupSettings(groupId, req.user.id);
    if (!s) return res.status(404).json({ error: 'Not found' });
    return res.json({ settings: { announcementOnly: s.announcement_only } });
  } catch (err) {
    return next(err);
  }
});

router.put('/:groupId', validate(putSchema), async (req, res, next) => {
  try {
    const { groupId } = req.params;
    if (!isUuid(groupId)) return res.status(400).json({ error: 'Invalid input' });
    const r = await setAnnouncementOnly({ groupId, actorId: req.user.id, value: req.body.announcementOnly });
    if (r === 'not_found') return res.status(404).json({ error: 'Not found' });
    if (r === 'forbidden') return res.status(403).json({ error: 'Only group admins can do this' });
    await notifyGroup(req.app.get('io'), groupId, 'settings_changed', { announcementOnly: req.body.announcementOnly });
    return res.json({ ok: true, settings: { announcementOnly: req.body.announcementOnly } });
  } catch (err) {
    return next(err);
  }
});

export default router;

// File: server/src/routes/group-settings.js
// End of file