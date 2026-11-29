// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : server/src/utils/callState.js
// Purpose : The in-memory state of voice/video calls. No call is ever written
//           to the database, so no call history exists on the server, and a
//           server restart simply ends every call (clients see a disconnect).
//           A call is { id, caller, callee, callerSocket, calleeSocket, kind,
//           silent, state: 'ringing' | 'active', counters for relayed network
//           candidates, timer }. "silent" calls look normal to the CALLER but
//           the callee is never rung - used when the callee blocked the caller
//           or is already busy, so those facts cannot be learned by calling.
//           byUser maps a user to the call they are in (a silent call is
//           registered for the caller only), which enforces "one call per
//           user". inviteAllowed is a sliding-window limiter of 5 invitations
//           per minute per user (x50 in TEST_MODE). RING_TIMEOUT_MS is 45
//           seconds (5 in TEST_MODE so tests do not wait), MAX_CALL_MS caps a
//           call at 4 hours, MAX_ICE_PER_SIDE caps relayed candidates at 100 per
//           side per call. endCall removes a call (idempotent) and clears its
//           timer. Single-process by design, like presence tracking.
// =============================================================================
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export const RING_TIMEOUT_MS = env.testMode ? 5000 : 45_000;
export const MAX_CALL_MS = 4 * 60 * 60 * 1000;
export const MAX_ICE_PER_SIDE = 100;
const MAX_INVITES_PER_MINUTE = 5 * (env.testMode ? 50 : 1);

const calls = new Map(); // callId -> call
const byUser = new Map(); // userId -> callId
const invites = new Map(); // userId -> timestamps of recent invitations

export const getCall = (id) => calls.get(id) ?? null;

export function callOf(userId) {
  const id = byUser.get(userId);
  return id ? getCall(id) : null;
}

export const isBusy = (userId) => byUser.has(userId);

export function inviteAllowed(userId, now = Date.now()) {
  const recent = (invites.get(userId) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= MAX_INVITES_PER_MINUTE) {
    invites.set(userId, recent);
    return false;
  }
  recent.push(now);
  invites.set(userId, recent);
  if (invites.size > 10_000) {
    for (const [key, times] of invites) if (!times.some((t) => now - t < 60_000)) invites.delete(key);
  }
  return true;
}

export function createCall({ caller, callee, callerSocket, kind, silent }) {
  const call = {
    id: crypto.randomUUID(),
    caller,
    callee,
    callerSocket,
    calleeSocket: null,
    kind,
    silent,
    state: 'ringing',
    iceCaller: 0,
    iceCallee: 0,
    createdAt: Date.now(),
    timer: null,
  };
  calls.set(call.id, call);
  byUser.set(caller, call.id);
  if (!silent) byUser.set(callee, call.id);
  return call;
}

// Returns the removed call, or null if it was already gone (so callers can ignore duplicates).
export function endCall(id) {
  const call = calls.get(id);
  if (!call) return null;
  clearTimeout(call.timer);
  calls.delete(id);
  if (byUser.get(call.caller) === id) byUser.delete(call.caller);
  if (byUser.get(call.callee) === id) byUser.delete(call.callee);
  return call;
}

// File: server/src/utils/callState.js
// End of file