// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/routes/calls.js
// Purpose : HTTP side of voice/video calls, auto-mounted at /api/calls. The
//           call signaling itself (ring, answer, reject, hang up, network
//           candidates) runs over the realtime socket - see
//           socket/handlers/calls.js. GET /ice-servers returns the STUN/TURN
//           servers the browser must pass to RTCPeerConnection, as { iceServers,
//           ttlSeconds }. TURN credentials are generated per user and expire
//           after one hour (see utils/iceServers.js); fetch a fresh set before
//           every call. If no servers are configured on the server the list is
//           empty and calls work only between devices that can reach each other
//           directly. The response is Cache-Control: no-store because it carries
//           credentials. Session required; rate limited.
// =============================================================================
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { socialLimiter } from '../middleware/security.js';
import { iceServersFor } from '../utils/iceServers.js';

const router = Router();
router.use(requireAuth, socialLimiter);

router.get('/ice-servers', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(iceServersFor(req.user.id));
});

export default router;

// File: server/src/routes/calls.js
// End of file