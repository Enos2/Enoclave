// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/group-privacy.js
// Purpose : HTTP API for "who can add me to groups", auto-mounted at
//           /api/group-privacy. GET / returns { groupPrivacy: { whoCanAdd } }.
//           PUT / { whoCanAdd } changes it: 'everyone' (the default), 'contacts'
//           (only people you know - your contacts, people you have messaged,
//           people whose message request you accepted) or 'nobody' (nobody can
//           add you; you can still join a group by opening an invite link and
//           waiting for an admin to approve, because asking to join is
//           consent). The rule applies to creating a group with you in it,
//           adding you to an existing group and approving join requests that you
//           did NOT make. Someone who cannot add you gets the same generic
//           "One or more users cannot be added" as for a missing or blocked user,
//           so the setting is never revealed. The body uses a strict zod schema
//           (unknown fields and invalid values give 400); the change is pushed to
//           ALL of your own devices as 'group-privacy:updated' { whoCanAdd }.
//           Session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { getGroupPrivacy, setGroupPrivacy } from '../models/GroupPrivacy.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const updateSchema = z.object({ whoCanAdd: z.enum(['everyone', 'contacts', 'nobody']) }).strict();

const shape = (r) => ({ whoCanAdd: r.who_can_add });

router.get('/', async (req, res, next) => {
  try {
    res.json({ groupPrivacy: shape(await getGroupPrivacy(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

router.put('/', validate(updateSchema), async (req, res, next) => {
  try {
    const groupPrivacy = shape(await setGroupPrivacy(req.user.id, req.body.whoCanAdd));
    req.app.get('io')?.to(`user:${req.user.id}`).emit('group-privacy:updated', groupPrivacy);
    res.json({ groupPrivacy });
  } catch (err) {
    next(err);
  }
});

export default router;

// File: server/src/routes/group-privacy.js
// End of file