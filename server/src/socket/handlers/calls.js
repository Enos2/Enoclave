// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/socket/handlers/calls.js
// Purpose : Realtime signaling for 1-to-1 voice and video calls (auto-loaded by
//           socket/index.js). The server only RELAYS setup messages; the media
//           travels directly between the two devices (WebRTC, encrypted with
//           DTLS-SRTP) and never reaches the server. Nothing about a call is
//           stored. IMPORTANT FOR CLIENTS: the SDP carries the DTLS
//           fingerprints that protect the call, so a client should ENCRYPT the
//           SDP (and the candidates) with the pairwise message key and send the
//           base64 ciphertext in the "sdp" / "candidate" fields - this handler
//           never parses them, so a malicious server then cannot swap
//           fingerprints to sit in the middle of the call.
//           Client -> server (each answers via the ack callback { ok } or { ok:
//           false, error }): call:invite { to, kind: 'audio'|'video', offer:
//           { type:'offer', sdp } } -> { ok, callId }; call:answer { callId,
//           answer: { type:'answer', sdp } }; call:reject { callId };
//           call:end { callId } (hang up, or cancel while ringing); call:ice {
//           callId, candidate: { candidate, sdpMid?, sdpMLineIndex?,
//           usernameFragment? } }. Server -> client: call:incoming { callId,
//           from, kind, offer }, call:answered { callId, answer }, call:ice {
//           callId, candidate }, call:ended { callId, reason: rejected |
//           cancelled | ended | timeout | disconnected | answered_elsewhere }.
//           Rules: callers may only ring people they have chatted with or added;
//           one call per user; all of the callee's devices ring and the others
//           are told "answered_elsewhere" when one answers; a callee who
//           blocked the caller, or is busy, is never rung but the caller sees
//           normal ringing and a later "timeout" (so blocks, presence and
//           activity cannot be probed); 5 invitations per minute; 100
//           candidates per side; ringing times out after 45 s and a call after
//           4 h; if the caller's device disconnects while ringing the callee is
//           told "cancelled", if the answering device disconnects mid-call the
//           other side is told "disconnected". Every payload is validated with a
//           strict zod schema, and call events have their own rate limit
//           (200 per 10 s per socket) so candidate bursts cannot starve chat.
//           Anyone who is not a participant gets the same "Call not found".
// =============================================================================
import { z } from 'zod';
import { isUuid } from '../../utils/serialize.js';
import { canCall } from '../../models/Call.js';
import {
  RING_TIMEOUT_MS,
  MAX_CALL_MS,
  MAX_ICE_PER_SIDE,
  createCall,
  getCall,
  endCall,
  callOf,
  isBusy,
  inviteAllowed,
} from '../../utils/callState.js';

const uuid = z.string().refine(isUuid);
const sdp = (type) => z.object({ type: z.literal(type), sdp: z.string().min(1).max(20000) }).strict();
const inviteSchema = z.object({ to: uuid, kind: z.enum(['audio', 'video']), offer: sdp('offer') }).strict();
const answerSchema = z.object({ callId: uuid, answer: sdp('answer') }).strict();
const idSchema = z.object({ callId: uuid }).strict();
const iceSchema = z
  .object({
    callId: uuid,
    candidate: z
      .object({
        candidate: z.string().max(2000),
        sdpMid: z.string().max(100).nullable().optional(),
        sdpMLineIndex: z.number().int().min(0).max(255).nullable().optional(),
        usernameFragment: z.string().max(100).nullable().optional(),
      })
      .strict(),
  })
  .strict();

const NOT_FOUND = { ok: false, error: 'Call not found' };

// Ends a call (once) and tells the people who should know. Silent calls never involved the callee.
function finish(io, call, reason) {
  if (!endCall(call.id)) return;
  const payload = { callId: call.id, reason };
  io.to(`user:${call.caller}`).emit('call:ended', payload);
  if (!call.silent) io.to(`user:${call.callee}`).emit('call:ended', payload);
}

function startTimer(io, call, ms) {
  clearTimeout(call.timer);
  call.timer = setTimeout(() => finish(io, call, 'timeout'), ms);
  call.timer.unref();
}

export default function register({ io, socket }) {
  const me = socket.data.user.id;
  const recent = [];

  const withinLimit = () => {
    const now = Date.now();
    while (recent.length && now - recent[0] > 10_000) recent.shift();
    if (recent.length >= 200) return false;
    recent.push(now);
    return true;
  };

  // Wraps a handler with the ack fallback, the rate limit and error handling.
  const on = (event, schema, handler) =>
    socket.on(event, async (payload, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      try {
        if (!withinLimit()) return reply({ ok: false, error: 'Slow down' });
        const parsed = schema.safeParse(payload);
        if (!parsed.success) return reply({ ok: false, error: 'Invalid request' });
        return await handler(parsed.data, reply);
      } catch (err) {
        console.error(`[socket] ${event} failed:`, err.message);
        return reply({ ok: false, error: 'Server error' });
      }
    });

  on('call:invite', inviteSchema, async ({ to, kind, offer }, reply) => {
    if (to === me) return reply({ ok: false, error: 'Invalid recipient' });
    if (isBusy(me)) return reply({ ok: false, error: 'You are already in a call' });
    if (!inviteAllowed(me)) return reply({ ok: false, error: 'Too many calls. Try again shortly.' });

    const verdict = await canCall(me, to);
    if (verdict === 'not_found') return reply({ ok: false, error: 'Invalid recipient' });
    if (verdict === 'i_blocked') return reply({ ok: false, error: 'You blocked this user. Unblock them to call.' });
    if (verdict === 'no_relation') {
      return reply({ ok: false, error: 'You can only call people you have chatted with or added as a contact' });
    }
    if (isBusy(me)) return reply({ ok: false, error: 'You are already in a call' }); // another event won the race

    const silent = verdict === 'blocked_me' || isBusy(to);
    const call = createCall({ caller: me, callee: to, callerSocket: socket.id, kind, silent });
    startTimer(io, call, RING_TIMEOUT_MS);
    if (!silent) io.to(`user:${to}`).emit('call:incoming', { callId: call.id, from: me, kind, offer });
    return reply({ ok: true, callId: call.id });
  });

  on('call:answer', answerSchema, ({ callId, answer }, reply) => {
    const call = getCall(callId);
    if (!call || call.silent || call.callee !== me || call.state !== 'ringing') return reply(NOT_FOUND);
    call.state = 'active';
    call.calleeSocket = socket.id;
    startTimer(io, call, MAX_CALL_MS);
    socket.to(`user:${me}`).emit('call:ended', { callId, reason: 'answered_elsewhere' });
    io.to(call.callerSocket).emit('call:answered', { callId, answer });
    return reply({ ok: true });
  });

  on('call:reject', idSchema, ({ callId }, reply) => {
    const call = getCall(callId);
    if (!call || call.silent || call.callee !== me || call.state !== 'ringing') return reply(NOT_FOUND);
    finish(io, call, 'rejected');
    return reply({ ok: true });
  });

  on('call:end', idSchema, ({ callId }, reply) => {
    const call = getCall(callId);
    if (!call) return reply(NOT_FOUND);
    const isCaller = call.caller === me;
    const isCallee = call.callee === me && !call.silent;
    if (!isCaller && !isCallee) return reply(NOT_FOUND);
    const reason = call.state === 'ringing' ? (isCaller ? 'cancelled' : 'rejected') : 'ended';
    finish(io, call, reason);
    return reply({ ok: true });
  });

  on('call:ice', iceSchema, ({ callId, candidate }, reply) => {
    const call = getCall(callId);
    if (!call) return reply(NOT_FOUND);
    const fromCaller = call.caller === me && socket.id === call.callerSocket;
    const fromCallee = call.callee === me && !call.silent && call.state === 'active' && socket.id === call.calleeSocket;
    if (!fromCaller && !fromCallee) return reply(NOT_FOUND);

    const counter = fromCaller ? 'iceCaller' : 'iceCallee';
    if (call[counter] >= MAX_ICE_PER_SIDE) return reply({ ok: false, error: 'Too many candidates' });
    call[counter] += 1;

    if (fromCallee) {
      io.to(call.callerSocket).emit('call:ice', { callId, candidate });
    } else if (!call.silent) {
      // Before the answer every device of the callee gets the candidates; after it only the answering device.
      const target = call.state === 'active' ? call.calleeSocket : `user:${call.callee}`;
      io.to(target).emit('call:ice', { callId, candidate });
    }
    return reply({ ok: true });
  });

  socket.on('disconnect', () => {
    const call = callOf(me);
    if (!call) return;
    if (call.caller === me && call.callerSocket === socket.id) {
      finish(io, call, call.state === 'ringing' ? 'cancelled' : 'disconnected');
    } else if (call.callee === me && !call.silent && call.state === 'active' && call.calleeSocket === socket.id) {
      finish(io, call, 'disconnected');
    }
  });
}

// File: server/src/socket/handlers/calls.js
// End of file