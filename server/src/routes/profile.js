// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/profile.js
// Purpose : HTTP API for the user's own profile, auto-mounted at /api/profile.
//           GET / returns { profile: { username, usernameChangedAt,
//           nextChangeAt, canChangeUsername } }. PUT /username { password,
//           username } changes the username: the passphrase is re-confirmed
//           first (bcrypt, constant time) with a per-user lockout of 5 failures
//           in 15 minutes (429 + Retry-After, even for the right passphrase);
//           the new name must follow the usual rules (3-24 characters, lowercase
//           letters, digits, underscore); a name that is already taken gives the
//           same "Username unavailable" as registration (409); the current name
//           gives 400; changes are limited to one per 30 days (409 with
//           nextChangeAt). The change is written to the audit log and pushed to
//           ALL of the user's own devices as 'profile:updated' { username }.
//           Sessions, contacts, groups, messages and verifications are
//           unaffected because they all point to the account id. Other people
//           see the new name the next time they load it. NOTE: the old name
//           becomes available to anyone straight away, so users should rely on
//           verified contacts and safety numbers, not on names. Strict zod
//           schema; session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { strictLimiter, socialLimiter } from '../middleware/security.js';
import { usernameSchema } from '../utils/schemas.js';
import { clientInfo } from '../utils/device.js';
import { confirmPassword } from '../utils/passwordCheck.js';
import { logEvent } from '../models/AuthEvent.js';
import { getProfile, changeUsername } from '../models/Profile.js';

const router = Router();
router.use(requireAuth);

const changeSchema = z.object({ password: z.string().min(1).max(72), username: usernameSchema }).strict();

const iso = (d) => (d instanceof Date ? d.toISOString() : null);

router.get('/', socialLimiter, async (req, res, next) => {
  try {
    const p = await getProfile(req.user.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    return res.json({
      profile: {
        username: p.username,
        usernameChangedAt: iso(p.username_changed_at),
        nextChangeAt: iso(p.next_change_at),
        canChangeUsername: !p.next_change_at || p.next_change_at <= new Date(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/username', strictLimiter, validate(changeSchema), async (req, res, next) => {
  try {
    if (!(await confirmPassword(req, res, 'username_change_failed', req.body.password))) return;

    const r = await changeUsername({ userId: req.user.id, username: req.body.username });
    if (r.error === 'taken') return res.status(409).json({ error: 'Username unavailable' });
    if (r.error === 'same') return res.status(400).json({ error: 'Choose a different username' });
    if (r.error === 'cooldown') {
      return res.status(409).json({ error: 'You can change your username only once every 30 days', nextChangeAt: iso(r.nextChangeAt) });
    }
    if (r.error) return res.status(404).json({ error: 'Not found' });

    await logEvent({ userId: req.user.id, username: req.user.username, event: 'username_changed', ...clientInfo(req) });
    req.app.get('io')?.to(`user:${req.user.id}`).emit('profile:updated', { username: r.username });
    return res.json({ ok: true, username: r.username, nextChangeAt: iso(r.nextChangeAt) });
  } catch (err) {
    return next(err);
  }
});

export default router;

// File: server/src/routes/profile.js
// End of file