// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/lib/ring.js
// Purpose : A simple ringtone for incoming calls, generated with the Web Audio
//           API (no audio files to download): startRing() plays a short soft
//           beep every two seconds until stopRing() is called; calling
//           startRing() again restarts it, so it can never double up. Browsers
//           only allow sound after the user has interacted with the page, so if
//           the sound is blocked this fails silently - the call screen is the
//           real notification, the sound is a bonus. All audio resources are
//           released by stopRing().
// =============================================================================
let context = null;
let timer = null;

export function stopRing() {
  clearInterval(timer);
  timer = null;
  if (context) {
    context.close().catch(() => {});
    context = null;
  }
}

export function startRing() {
  stopRing();
  try {
    context = new AudioContext();
    const beep = () => {
      if (!context) return;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = 440;
      gain.gain.value = 0.05;
      osc.connect(gain).connect(context.destination);
      osc.start();
      osc.stop(context.currentTime + 0.4);
    };
    beep();
    timer = setInterval(beep, 2000);
  } catch {
    /* sound is optional */
  }
}

// File: client/src/lib/ring.js
// End of file