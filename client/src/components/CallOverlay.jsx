// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/CallOverlay.jsx
// Purpose : Everything the user sees during a call, driven by the 'call' slice.
//           RINGING (incoming): a full-screen card with the caller's avatar and
//           name, "Incoming voice/video call", and Accept / Decline. CALLING,
//           CONNECTING and CONNECTED: the remote video fills the screen (for a
//           voice call, or while the other side has no camera, their avatar and
//           name are shown instead and the audio plays through the same element),
//           a small mirrored preview of the user's own camera, a status line
//           ("Calling @name…", "Connecting…", then the running time) and the
//           controls: mute, camera on/off (only when a camera is in use) and the
//           red hang-up button. A short notice appears when something noteworthy
//           happened (for example "Camera unavailable. Continuing with audio
//           only."). ENDED: a small toast with the result for four seconds ("No
//           answer.", "Missed call.", "Call ended." ...). Idle: nothing is drawn.
//           The streams are attached to the media elements through refs, and the
//           clock re-renders once a second only while connected.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { acceptCall, hangUp, rejectCall, toggleCamera, toggleMute } from '../actions/calls.js';
import { useStore } from '../lib/store.js';
import Avatar from './Avatar.jsx';

const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function MediaView({ stream, muted = false, className }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.srcObject = stream ?? null;
  }, [stream]);
  return <video ref={ref} className={className} autoPlay playsInline muted={muted} />;
}

export default function CallOverlay() {
  const call = useStore((s) => s.call);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (call.phase !== 'connected') return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [call.phase]);

  if (call.phase === 'idle') return null;

  if (call.phase === 'ended') {
    return (
      <div className="call-toast" role="status">
        {call.peerName ? `@${call.peerName}: ` : ''}
        {call.notice}
      </div>
    );
  }

  const name = call.peerName ?? '…';

  if (call.phase === 'ringing') {
    return (
      <div className="call-screen" role="alertdialog" aria-modal="true" aria-label="Incoming call">
        <div className="call-card">
          <Avatar name={name} size={96} />
          <h2>@{name}</h2>
          <p className="muted">Incoming {call.kind === 'video' ? 'video' : 'voice'} call</p>
          <div className="call-controls">
            <button type="button" className="call-btn decline" onClick={rejectCall} aria-label="Decline">✕</button>
            <button type="button" className="call-btn accept" onClick={acceptCall} aria-label="Accept">✓</button>
          </div>
        </div>
      </div>
    );
  }

  const hasRemoteVideo = (call.remote?.getVideoTracks().length ?? 0) > 0;
  const hasLocalVideo = (call.local?.getVideoTracks().length ?? 0) > 0;
  const status = call.phase === 'calling' ? `Calling @${name}…` : call.phase === 'connecting' ? 'Connecting…' : mmss(now - (call.startedAt ?? now));

  return (
    <div className="call-screen" role="dialog" aria-modal="true" aria-label="Call">
      <MediaView stream={call.remote} className={`call-remote${hasRemoteVideo ? '' : ' hidden'}`} />
      {!hasRemoteVideo && (
        <div className="call-card">
          <Avatar name={name} size={96} />
          <h2>@{name}</h2>
        </div>
      )}
      {hasLocalVideo && <MediaView stream={call.local} muted className={`call-local${call.cameraOff ? ' off' : ''}`} />}
      <div className="call-bottom">
        <p className="call-status" role="status">{status}</p>
        {call.notice && <p className="call-note">{call.notice}</p>}
        <div className="call-controls">
          <button type="button" className={`call-btn${call.muted ? ' on' : ''}`} onClick={toggleMute} aria-pressed={call.muted} aria-label={call.muted ? 'Unmute' : 'Mute'}>
            {call.muted ? '🔇' : '🎙️'}
          </button>
          {hasLocalVideo && (
            <button type="button" className={`call-btn${call.cameraOff ? ' on' : ''}`} onClick={toggleCamera} aria-pressed={call.cameraOff} aria-label={call.cameraOff ? 'Turn camera on' : 'Turn camera off'}>
              {call.cameraOff ? '🚫' : '📷'}
            </button>
          )}
          <button type="button" className="call-btn decline" onClick={() => hangUp(call.phase === 'calling' ? 'Call cancelled.' : 'Call ended.')} aria-label="Hang up">
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

// File: client/src/components/CallOverlay.jsx
// End of file