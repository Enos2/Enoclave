// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/composerTools/20-voice.jsx
// Purpose : The 🎤 button of the message box (a composerTools plug-in): record a
//           voice note of up to 2 minutes. The first click asks the browser for
//           microphone permission and starts recording (Opus in WebM, or MP4/Ogg
//           where that is what the browser supports); while recording the button
//           row shows a timer with Send and Cancel. The recording is stopped at 2
//           minutes automatically. Send encrypts the audio on this device and
//           uploads it as ciphertext like any attachment (actions/attachments.js);
//           Cancel throws it away. The microphone is released as soon as recording
//           stops, and leaving the chat while recording cancels it, also while
//           the browser is still granting access; a second click meanwhile does
//           nothing. Errors
//           (permission denied, unsupported browser, too large, blocked) go to the
//           chat's error banner. The "still mounted" flag is set to true every time
//           the component's effect starts: React's development mode mounts, unmounts
//           and mounts again, and a flag that stayed false after that simulated
//           unmount made every recording hang on "recording" and never send.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import { NO_BURN, sendAttachment } from '../../actions/attachments.js';
import { safeMime } from '../../lib/payload.js';

const TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
const MAX_SECONDS = 120;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Voice({ ctx, disabled, onError, opts }) {
  const [state, setState] = useState('idle'); // idle | recording | sending
  const [seconds, setSeconds] = useState(0);
  const session = useRef(null);
  const alive = useRef(true);
  const asking = useRef(false); // true while the browser is still granting access

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      finish(true);
    };
  }, []);

  function finish(cancel) {
    const s = session.current;
    if (!s) return;
    s.cancelled = cancel;
    clearInterval(s.timer);
    if (s.recorder.state !== 'inactive') s.recorder.stop();
    else handleStopped(s);
  }

  async function handleStopped(s) {
    if (s.done) return;
    s.done = true;
    s.stream.getTracks().forEach((t) => t.stop());
    if (session.current === s) session.current = null;
    if (s.cancelled || !alive.current) {
      if (alive.current) setState('idle');
      return;
    }
    setState('sending');
    try {
      const type = s.recorder.mimeType || 'audio/webm';
      const bytes = new Uint8Array(await new Blob(s.chunks, { type }).arrayBuffer());
      const dur = Math.max(1, Math.round((Date.now() - s.started) / 1000));
      await sendAttachment(ctx, { kind: 'voice', bytes, name: 'voice', mime: safeMime(type.split(';')[0], 'audio/webm'), dur }, opts);
    } catch (err) {
      onError(err.message || 'Could not send the voice note');
    } finally {
      if (alive.current) setState('idle');
    }
  }

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError('Voice notes are not supported in this browser.');
      return;
    }
    if (opts.burnAfterReadSeconds) {
      onError(NO_BURN);
      return;
    }
    if (asking.current || session.current) return;
    asking.current = true;
    onError('');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onError('Microphone access was denied.');
      return;
    } finally {
      asking.current = false;
    }
    if (!alive.current) {
      stream.getTracks().forEach((t) => t.stop()); // the chat was left while we waited
      return;
    }
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const s = { recorder, stream, chunks: [], started: Date.now(), cancelled: false, done: false, timer: null };
    recorder.ondataavailable = (e) => {
      if (e.data.size) s.chunks.push(e.data);
    };
    recorder.onstop = () => handleStopped(s);
    session.current = s;
    recorder.start(1000);
    setSeconds(0);
    setState('recording');
    s.timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - s.started) / 1000);
      setSeconds(elapsed);
      if (elapsed >= MAX_SECONDS) finish(false);
    }, 500);
  }

  if (!ctx) return null;
  if (state === 'recording') {
    return (
      <span className="recording">
        <span className="rec-dot" aria-hidden="true" /> {mmss(seconds)}
        <button type="button" className="tool-send" onClick={() => finish(false)}>Send</button>
        <button type="button" className="ghost tool" onClick={() => finish(true)}>Cancel</button>
      </span>
    );
  }
  return (
    <button type="button" className="ghost tool" disabled={disabled || state === 'sending'} onClick={start} title="Record a voice note" aria-label="Record a voice note">
      {state === 'sending' ? '…' : '🎤'}
    </button>
  );
}

// File: client/src/plugins/composerTools/20-voice.jsx
// End of file