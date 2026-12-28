// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/99-idle.jsx
// Purpose : Blurs chats after the chosen time without activity. It draws nothing.
// =============================================================================
import { useEffect } from 'react';
import { idleSeconds } from '../lib/idle.js';

const ACTIVITY = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];

export default function IdleBlur() {
  useEffect(() => {
    const root = document.documentElement;
    let timer;
    function restart() {
      clearTimeout(timer);
      root.classList.remove('idle');
      const seconds = idleSeconds();
      if (seconds) timer = setTimeout(() => root.classList.add('idle'), seconds * 1000);
    }
    ACTIVITY.forEach((name) => window.addEventListener(name, restart, { passive: true }));
    restart();
    return () => {
      ACTIVITY.forEach((name) => window.removeEventListener(name, restart));
      clearTimeout(timer);
      root.classList.remove('idle');
    };
  }, []);

  return null;
}

// File: client/src/sidebar/99-idle.jsx
// End of file