// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/verifications.js
// Purpose : HTTP API for verified contacts, auto-mounted at /api/verifications.
//           After two people compare their safety numbers in person (or over a
//           trusted channel), one of them records it: PUT /:peerId {
//           fingerprint } where fingerprint is the SHA-256 (lowercase hex) of
//           "<x>.<y>" from the person's public key, as the client saw it. If
//           that is no longer the person's current key the answer is 409 (the
//           key changed - compare again). GET / lists everyone you verified,
//           each with verifiedFingerprint, currentFingerprint, current (true if
//           their key is still the one you verified) and keyChanged (the
//           opposite: a warning the client must show prominently). GET
//           /:peerId returns the same for one person, or { verified: false }.
//           DELETE /:peerId removes a verification. Everything here is private
//           to the caller: the other person is never told. Errors: 400 invalid
//           (including verifying yourself), 404 unknown person or nothing to
//           remove, 409 key changed or the list is full (500 people). Strict
//           zod schema; session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { socialLimiter } from '../middleware/security.js';
import { isUuid } from '../utils/serialize.js';
import { fingerprintOf, setVerified, listVerified, getVerified, removeVerified } from '../models/Verification.js';

const router = Router();
router.use(requireAuth, socialLimiter);

const putSchema = z.object({ fingerprint: z.string().regex(/^[a-f0-9]{64}$/) }).strict();

const ERRORS = {
  not_found: [404, 'Not found'],
  key_changed: [409, 'This person\'s key changed. Compare the new safety number first'],
  limit: [409, 'Too many verified contacts'],
};

const shape = (r) => {
  const current = fingerprintOf(r.public_key);
  return {
    userId: r.id,
    username: r.username,
    verified: true,
    verifiedAt: r.verified_at,
    verifiedFingerprint: r.key_fingerprint,
    currentFingerprint: current,
    current: current === r.key_fingerprint,
    keyChanged: current !== r.key_fingerprint,
  };
};

router.get('/', async (req, res, next) => {
  try {
    res.json({ verifications: (await listVerified(req.user.id)).map(shape) });
  } catch (err) {
    next(err);
  }
});

router.get('/:peerId', async (req, res, next) => {
  try {
    if (!isUuid(req.params.peerId)) return res.status(400).json({ error: 'Invalid input' });
    const r = await getVerified(req.user.id, req.params.peerId);
    return res.json(r ? shape(r) : { verified: false });
  } catch (err) {
    return next(err);
  }
});

router.put('/:peerId', validate(putSchema), async (req, res, next) => {
  try {
    const { peerId } = req.params;
    if (!isUuid(peerId) || peerId === req.user.id) return res.status(400).json({ error: 'Invalid input' });
    const r = await setVerified({ userId: req.user.id, peerId, fingerprint: req.body.fingerprint });
    if (r.error) {
      const [status, error] = ERRORS[r.error];
      return res.status(status).json({ error });
    }
    return res.json({ ok: true, verifiedAt: r.verifiedAt });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:peerId', async (req, res, next) => {
  try {
    if (!isUuid(req.params.peerId)) return res.status(400).json({ error: 'Invalid input' });
    if (!(await removeVerified(req.user.id, req.params.peerId))) return res.status(404).json({ error: 'Not found' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;

// File: server/src/routes/verifications.js
// End of file