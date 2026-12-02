// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/socket.js
// Purpose : The single realtime (Socket.IO) connection. connectSocket creates it
//           ONCE, with the login cookie (withCredentials) and WebSocket only,
//           registers the forwarding listeners BEFORE connecting (the server
//           pushes presence data right after the handshake) and then connects.
//           Every server event is forwarded to handlers registered with
//           onSocket(event, handler); a handler that throws is logged and does
//           not break the others. Synthetic events: 'socket:connect',
//           'socket:disconnect' and 'socket:error' (the message of a failed
//           handshake, for example "unauthorized"). A connection refused by the
//           server's middleware is NOT retried automatically by Socket.IO, so
//           this module retries it after 5 seconds. emitAck sends an event and
//           resolves with the server's acknowledgement { ok, error? } (or
//           { ok: false } after 15 seconds / when offline) and never rejects;
//           emitFast is fire-and-forget for signals that need no answer (typing,
//           receipts). disconnectSocket tears everything down on logout.
// =============================================================================
import { io } from 'socket.io-client';
import { API_BASE } from './config.js';

let socket = null;
const listeners = new Map();

export function onSocket(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
  return () => listeners.get(event)?.delete(handler);
}

function dispatch(event, data) {
  for (const handler of listeners.get(event) ?? []) {
    try {
      handler(data);
    } catch (err) {
      console.error(`[socket] handler for "${event}" failed:`, err);
    }
  }
}

export function connectSocket() {
  if (socket) return socket;
  const s = io(API_BASE, {
    withCredentials: true,
    transports: ['websocket'],
    autoConnect: false,
    reconnectionDelayMax: 10_000,
  });
  socket = s;
  s.onAny(dispatch);
  s.on('connect', () => dispatch('socket:connect'));
  s.on('disconnect', () => dispatch('socket:disconnect'));
  s.on('connect_error', (err) => {
    dispatch('socket:error', err.message);
    if (!s.active) {
      setTimeout(() => {
        if (socket === s) s.connect();
      }, 5000);
    }
  });
  s.connect();
  return s;
}

export function disconnectSocket() {
  if (!socket) return;
  socket.offAny();
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}

export function emitAck(event, payload, timeoutMs = 15_000) {
  return new Promise((resolve) => {
    if (!socket?.connected) return resolve({ ok: false, error: 'Not connected to the server' });
    socket.timeout(timeoutMs).emit(event, payload, (err, response) => {
      resolve(err ? { ok: false, error: 'No response from the server' } : response);
    });
    return undefined;
  });
}

export function emitFast(event, payload) {
  if (socket?.connected) socket.emit(event, payload);
}

// File: client/src/lib/socket.js
// End of file