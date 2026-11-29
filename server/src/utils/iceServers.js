// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/iceServers.js
// Purpose : Builds the list of STUN/TURN servers a browser needs to set up a
//           WebRTC call. Configuration comes from OPTIONAL environment
//           variables: STUN_URLS (comma-separated, e.g. stun:stun.example.org:
//           3478), TURN_URLS (comma-separated, e.g. turn:turn.example.org:3478?
//           transport=udp) and TURN_SECRET (the shared secret of a coturn server
//           running with "use-auth-secret"). Nothing is configured by default on
//           purpose: this is a privacy product and must not silently send users'
//           network addresses to a third party. With nothing configured calls
//           still work on the same network. Every URL is checked against a
//           strict pattern and invalid ones are dropped, so a configuration
//           typo can never inject anything odd into a client. TURN credentials
//           are EPHEMERAL, using the coturn REST convention: username is
//           "<expiry unix time>:<user id>" and the credential is the base64
//           HMAC-SHA1 of that username with TURN_SECRET; they expire after one
//           hour, so a leaked credential is nearly useless. The variables are
//           read on every call, so they can be tested without restarting.
// =============================================================================
import crypto from 'node:crypto';
import '../config/env.js'; // loads .env so the optional variables are available

export const TURN_TTL_SECONDS = 3600;

const URL_RE = /^(stun|stuns|turn|turns):[a-z0-9._:\-[\]]+(\?transport=(udp|tcp))?$/i;
const list = (value) =>
  String(value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => URL_RE.test(s));

export function iceServersFor(userId, nowMs = Date.now()) {
  const stun = list(process.env.STUN_URLS);
  const turn = list(process.env.TURN_URLS);
  const secret = process.env.TURN_SECRET;
  const iceServers = [];

  if (stun.length) iceServers.push({ urls: stun });
  if (turn.length && secret) {
    const username = `${Math.floor(nowMs / 1000) + TURN_TTL_SECONDS}:${userId}`;
    const credential = crypto.createHmac('sha1', secret).update(username).digest('base64');
    iceServers.push({ urls: turn, username, credential });
  }
  return { iceServers, ttlSeconds: TURN_TTL_SECONDS };
}

// File: server/src/utils/iceServers.js
// End of file