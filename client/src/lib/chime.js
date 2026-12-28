// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/chime.js
// Purpose : A short sound for new messages, made by the browser itself (no sound files). The
//           choice is kept on this device and is off by default.
// =============================================================================
const KEY = 'enoclave.chime';

export function chimeOn() {
  try {
    return localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

export function setChime(on) {
  try {
    localStorage.setItem(KEY, on ? 'yes' : 'no');
  } catch {
    // storage is blocked: the sound stays off
  }
}

// Only for someone else's new message, in a chat that is not muted, while away.
export const shouldChime = ({ enabled, message, muted, away }) => Boolean(enabled && message && !message.mine && !muted && away);

export function playChime() {
  try {
    const audio = new AudioContext();
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    volume.gain.setValueAtTime(0.15, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25);
    tone.connect(volume).connect(audio.destination);
    tone.onended = () => audio.close();
    tone.start();
    tone.stop(audio.currentTime + 0.25);
  } catch {
    // no audio on this device
  }
}

// File: client/src/lib/chime.js
// End of file