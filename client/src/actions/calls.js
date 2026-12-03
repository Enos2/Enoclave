// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/actions/calls.js
// Purpose : Voice and video calls (WebRTC) between two people. It owns the
//           'call' slice - phase ('idle' | 'calling' | 'ringing' | 'connecting' |
//           'connected' | 'ended'), callId, peerId, peerName, kind ('audio' |
//           'video'), isCaller, muted, cameraOff, startedAt, notice, the local
//           and remote MediaStreams and a track counter - and keeps the actual
//           RTCPeerConnection in module variables. FLOW as the server defines it:
//           the caller gets camera/microphone, fetches STUN/TURN servers
//           (api.calls.iceServers), creates an offer and sends 'call:invite'; every
//           device of the callee rings ('call:incoming'); the callee accepts - gets
//           media, applies the decrypted offer, creates an answer and sends
//           'call:answer'; the caller applies the answer ('call:answered'); both
//           sides exchange network candidates with 'call:ice' until the connection
//           is up; either side hangs up with 'call:end', the callee can decline
//           with 'call:reject'. SECURITY: the SDP and every candidate are encrypted
//           with the pairwise message key before they leave this device
//           (lib/callcrypto.js), so the server can neither read nor alter them.
//           ORDERING RULES it respects: local candidates are held back until the
//           server knows the call (the caller waits for the invite's call id; the
//           callee waits until its answer was accepted - the server refuses
//           earlier ones); remote candidates that arrive before the remote
//           description is applied are queued and applied right after. Every
//           asynchronous step re-checks that the call it belongs to is still the
//           current one, so hanging up at ANY moment releases the camera and
//           microphone and cancels the call at the server. A video call falls back
//           to audio only when no camera is available. ended notices are shown for
//           four seconds ("No answer", "Missed call", "Call ended" ...).
//           onSocketLost ends a call when the realtime connection drops.
// =============================================================================
import { api } from '../lib/api.js';
import { looksLikeSdp, packText, parseCandidate, unpackText } from '../lib/callcrypto.js';
import { startRing, stopRing } from '../lib/ring.js';
import { emitAck, emitFast } from '../lib/socket.js';
import { defineSlice, getState, setState } from '../lib/store.js';
import { refreshPeer } from './direct.js';

const IDLE = {
  phase: 'idle',
  callId: null,
  peerId: null,
  peerName: null,
  kind: 'audio',
  isCaller: false,
  muted: false,
  cameraOff: false,
  startedAt: null,
  notice: null,
  local: null,
  remote: null,
  tracks: 0,
};
defineSlice('call', IDLE);

let pc = null;
let localStream = null;
let remoteStream = null;
let session = null;
let endedTimer = null;

const BUSY = new Set(['calling', 'ringing', 'connecting', 'connected']);
const setCall = (patch) => setState((s) => ({ call: { ...s.call, ...patch } }));
export const inCall = () => BUSY.has(getState().call.phase);

function endedText(reason, isCaller) {
  switch (reason) {
    case 'rejected': return 'The call was declined.';
    case 'cancelled': return 'Missed call.';
    case 'ended': return 'Call ended.';
    case 'timeout': return isCaller ? 'No answer.' : 'Missed call.';
    case 'disconnected': return 'The connection was lost.';
    case 'answered_elsewhere': return 'Answered on another device.';
    default: return 'The call ended.';
  }
}

// Releases everything and shows the result; notice = null goes straight back to idle.
function teardown(notice) {
  stopRing();
  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.onconnectionstatechange = null;
    pc.close();
    pc = null;
  }
  localStream?.getTracks().forEach((t) => t.stop());
  localStream = null;
  remoteStream = null;
  session = null;
  const peerName = getState().call.peerName;
  setState({ call: { ...IDLE, phase: notice ? 'ended' : 'idle', notice, peerName } });
  clearTimeout(endedTimer);
  if (notice) {
    endedTimer = setTimeout(() => {
      if (getState().call.phase === 'ended') setState({ call: IDLE });
    }, 4000);
  }
}

async function getMedia(kind) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not support calls.');
  const attempt = (video) => navigator.mediaDevices.getUserMedia({ audio: true, video });
  try {
    try {
      return await attempt(kind === 'video' ? { facingMode: 'user' } : false);
    } catch (err) {
      if (kind === 'video' && ['NotFoundError', 'NotReadableError', 'OverconstrainedError'].includes(err.name)) {
        const audioOnly = await attempt(false);
        setCall({ notice: 'Camera unavailable. Continuing with audio only.' });
        return audioOnly;
      }
      throw err;
    }
  } catch (err) {
    if (err.name === 'NotAllowedError') throw new Error('Allow the microphone (and camera) to make calls.');
    if (err.name === 'NotFoundError') throw new Error('No microphone was found.');
    throw new Error(err.message?.startsWith('This browser') ? err.message : 'Could not access the microphone or camera.');
  }
}

// ---- network candidates -------------------------------------------------------------------------

async function sendCandidate(c) {
  const s = session;
  if (!s) return;
  const packed = await packText(
    s.peer,
    JSON.stringify({ candidate: c.candidate, sdpMid: c.sdpMid, sdpMLineIndex: c.sdpMLineIndex, usernameFragment: c.usernameFragment })
  );
  if (session === s) emitFast('call:ice', { callId: s.callId, candidate: { candidate: packed } });
}

function onLocalCandidate(c) {
  if (!session) return;
  if (session.sendReady) sendCandidate(c).catch(() => {});
  else session.pendingLocalIce.push(c);
}

function flushLocalIce() {
  if (!session) return;
  for (const c of session.pendingLocalIce.splice(0)) sendCandidate(c).catch(() => {});
}

async function flushRemoteIce() {
  const s = session;
  if (!s || !pc) return;
  for (const init of s.pendingRemoteIce.splice(0)) {
    try {
      await pc.addIceCandidate(init);
    } catch {
      /* a stale or unusable candidate */
    }
  }
}

export async function onRemoteIce({ callId, candidate }) {
  const s = session;
  if (!s || (s.callId && s.callId !== callId)) return;
  const text = await unpackText(s.peer, candidate?.candidate);
  const init = text ? parseCandidate(text) : null;
  if (!init || session !== s) return;
  if (pc && s.remoteReady) {
    try {
      await pc.addIceCandidate(init);
    } catch {
      /* a stale or unusable candidate */
    }
  } else {
    s.pendingRemoteIce.push(init);
  }
}

// ---- the peer connection ------------------------------------------------------------------------

function createConnection(iceServers) {
  const conn = new RTCPeerConnection({ iceServers });
  remoteStream = new MediaStream();
  conn.ontrack = (e) => {
    remoteStream.addTrack(e.track);
    setState((s) => ({ call: { ...s.call, remote: remoteStream, tracks: s.call.tracks + 1 } }));
  };
  conn.onicecandidate = (e) => {
    if (e.candidate) onLocalCandidate(e.candidate);
  };
  conn.onconnectionstatechange = () => {
    if (conn !== pc) return;
    if (conn.connectionState === 'connected') setCall({ phase: 'connected', startedAt: getState().call.startedAt ?? Date.now() });
    else if (conn.connectionState === 'failed') hangUp('The call could not connect. Check your network.');
  };
  pc = conn;
  return conn;
}

// ---- starting, answering, ending ---------------------------------------------------------------

export async function startCall(peerId, kind) {
  if (!window.RTCPeerConnection) throw new Error('Calls are not supported in this browser.');
  if (inCall()) throw new Error('You are already in a call.');
  clearTimeout(endedTimer);
  setState({ call: { ...IDLE, phase: 'calling', peerId, kind, isCaller: true } });

  const mine = {
    callId: null, peer: null, isCaller: true, kind,
    pendingRemoteIce: [], pendingLocalIce: [], remoteReady: false, sendReady: false, cancelled: false, earlyAnswer: null,
  };
  session = mine;
  const alive = () => session === mine;

  try {
    mine.peer = await refreshPeer(peerId);
    if (!alive()) return;
    setCall({ peerName: mine.peer.username });

    const stream = await getMedia(kind);
    if (!alive()) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    localStream = stream;
    setCall({ local: stream });

    const { iceServers } = await api.calls.iceServers();
    if (!alive()) return;
    const conn = createConnection(iceServers);
    for (const track of stream.getTracks()) conn.addTrack(track, stream);
    const offer = await conn.createOffer();
    await conn.setLocalDescription(offer);
    const sdp = await packText(mine.peer, offer.sdp);
    if (sdp.length > 20_000) throw new Error('The call setup data is too large.');
    if (!alive()) return;

    const ack = await emitAck('call:invite', { to: peerId, kind, offer: { type: 'offer', sdp } });
    if (ack?.ok && (!alive() || mine.cancelled)) {
      emitFast('call:end', { callId: ack.callId }); // hung up while the invite was in flight
      return;
    }
    if (!alive()) return;
    if (!ack?.ok) throw new Error(ack?.error || 'Could not start the call.');

    mine.callId = ack.callId;
    setCall({ callId: ack.callId });
    mine.sendReady = true;
    flushLocalIce();
    if (mine.earlyAnswer) await onAnswered(mine.earlyAnswer);
  } catch (err) {
    if (inCall() && alive()) teardown(err.message || 'The call failed.');
  }
  return undefined;
}

export async function onIncoming({ callId, from, kind, offer }) {
  if (inCall()) {
    emitFast('call:reject', { callId });
    return;
  }
  let peer;
  try {
    peer = await refreshPeer(from);
  } catch {
    emitFast('call:reject', { callId });
    return;
  }
  clearTimeout(endedTimer);
  session = {
    callId, peer, isCaller: false, kind, offerPacked: offer?.sdp,
    pendingRemoteIce: [], pendingLocalIce: [], remoteReady: false, sendReady: false, cancelled: false, earlyAnswer: null,
  };
  setState({ call: { ...IDLE, phase: 'ringing', callId, peerId: from, peerName: peer.username, kind } });
  startRing();
}

export async function acceptCall() {
  const s = session;
  if (!s || s.isCaller || getState().call.phase !== 'ringing') return;
  stopRing();
  setCall({ phase: 'connecting', notice: null });
  const alive = () => session === s;

  try {
    const sdp = await unpackText(s.peer, s.offerPacked);
    if (!looksLikeSdp(sdp)) throw new Error('The call offer could not be decrypted.');

    const stream = await getMedia(s.kind);
    if (!alive()) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    localStream = stream;
    setCall({ local: stream });

    const { iceServers } = await api.calls.iceServers();
    if (!alive()) return;
    const conn = createConnection(iceServers);
    for (const track of stream.getTracks()) conn.addTrack(track, stream);
    await conn.setRemoteDescription({ type: 'offer', sdp });
    s.remoteReady = true;
    await flushRemoteIce();
    const answer = await conn.createAnswer();
    await conn.setLocalDescription(answer);
    if (!alive()) return;

    const packed = await packText(s.peer, answer.sdp);
    const ack = await emitAck('call:answer', { callId: s.callId, answer: { type: 'answer', sdp: packed } });
    if (!alive()) return;
    if (!ack?.ok) throw new Error(ack?.error || 'The call is no longer available.');
    s.sendReady = true;
    flushLocalIce();
  } catch (err) {
    if (alive()) hangUp(err.message || 'The call failed.');
  }
}

export async function onAnswered({ callId, answer }) {
  const s = session;
  if (!s || !s.isCaller) return;
  if (!s.callId) {
    s.earlyAnswer = { callId, answer }; // the invite acknowledgement has not arrived yet
    return;
  }
  if (s.callId !== callId || !pc || s.remoteReady) return;
  const sdp = await unpackText(s.peer, answer?.sdp);
  if (session !== s) return;
  if (!looksLikeSdp(sdp)) {
    hangUp('The answer to the call could not be decrypted.');
    return;
  }
  try {
    await pc.setRemoteDescription({ type: 'answer', sdp });
  } catch {
    hangUp('The call could not be set up.');
    return;
  }
  s.remoteReady = true;
  setCall({ phase: 'connecting' });
  await flushRemoteIce();
}

export function rejectCall() {
  const s = session;
  if (s?.callId) emitFast('call:reject', { callId: s.callId });
  teardown(null);
}

export function hangUp(notice = 'Call ended.') {
  const s = session;
  if (s?.callId) emitFast('call:end', { callId: s.callId });
  else if (s) s.cancelled = true;
  teardown(notice);
}

export function onEnded({ callId, reason }) {
  const s = session;
  if (!s || (s.callId && s.callId !== callId)) return;
  teardown(endedText(reason, s.isCaller));
}

export function onSocketLost() {
  if (session) teardown('The connection to the server was lost.');
}

export function toggleMute() {
  const muted = !getState().call.muted;
  localStream?.getAudioTracks().forEach((t) => {
    t.enabled = !muted;
  });
  setCall({ muted });
}

export function toggleCamera() {
  const cameraOff = !getState().call.cameraOff;
  localStream?.getVideoTracks().forEach((t) => {
    t.enabled = !cameraOff;
  });
  setCall({ cameraOff });
}

// File: client/src/actions/calls.js
// End of file