// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/privacy.js
// Purpose : HTTP API for the user's privacy controls, auto-mounted at
//           /api/privacy. GET / returns { privacy: { whoCanMessage,
//           discoverable } }. PUT / changes either or both (at least one field;
//           unknown fields or an invalid value are rejected with 400 by a strict
//           zod schema). whoCanMessage: 'everyone' (the default: anyone can send
//           you messages), 'requests' (strangers can send up to 3 messages that
//           wait as a message request until you accept or decline - see
//           /api/requests) or 'contacts' (strangers cannot message you at all
//           and are told so). People you know - contacts, people you have
//           messaged, accepted senders - are never affected. discoverable:
//           false hides you from partial username searches (people who type
//           your exact username still find you). Changes apply immediately and
//           are pushed to ALL of the user's own devices as 'privacy:updated' {
//           whoCanMessage, discoverable }. Session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { getPrivacy, updatePrivacy } from '../models/Privacy.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const updateSchema = z
  .object({
    whoCanMessage: z.enum(['everyone', 'requests', 'contacts']).optional(),
    discoverable: z.boolean().optional(),
  })
  .strict()
  .refine((b) => Object.keys(b).length > 0, { message: 'Nothing to update' });

const shape = (p) => ({ whoCanMessage: p.who_can_message, discoverable: p.discoverable });

router.get('/', async (req, res, next) => {
  try {
    res.json({ privacy: shape(await getPrivacy(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

router.put('/', validate(updateSchema), async (req, res, next) => {
  try {
    const privacy = shape(await updatePrivacy(req.user.id, req.body));
    req.app.get('io')?.to(`user:${req.user.id}`).emit('privacy:updated', privacy);
    res.json({ privacy });
  } catch (err) {
    next(err);
  }
});

export default router;

// File: server/src/routes/privacy.js
// End of file