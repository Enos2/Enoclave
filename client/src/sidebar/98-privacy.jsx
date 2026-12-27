// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/98-privacy.jsx
// Purpose : Blurs chats while the window is not in front, if chosen in Settings. It draws
//           nothing.
// =============================================================================
import { useEffect } from 'react';
import { blurWhenAway } from '../lib/display.js';

export default function PrivacyBlur() {
  useEffect(() => {
    const root = document.documentElement;
    const hide = () => blurWhenAway() && root.classList.add('away');
    const show = () => root.classList.remove('away');
    const change = () => (document.visibilityState === 'hidden' ? hide() : show());
    window.addEventListener('blur', hide);
    window.addEventListener('focus', show);
    document.addEventListener('visibilitychange', change);
    return () => {
      window.removeEventListener('blur', hide);
      window.removeEventListener('focus', show);
      document.removeEventListener('visibilitychange', change);
      show();
    };
  }, []);

  return null;
}

// File: client/src/sidebar/98-privacy.jsx
// End of file
