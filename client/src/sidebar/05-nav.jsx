// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/05-nav.jsx
// Purpose : The navigation tabs under the account header. Three fixed entries
//           (Chats, Contacts, Settings) plus every page that declares
//           route.nav = { label, order } in its own file (see lib/nav.js), sorted
//           by order - so a new page appears here without editing this file. The
//           links are plain "#/..." links, so the back button works. "Chats" is
//           highlighted on the home page and in any open direct or group chat.
// =============================================================================
import { navLinks } from '../lib/nav.js';
import { usePath } from '../lib/router.js';

const LINKS = [['/', 'Chats', 0], ['/contacts', 'Contacts', 10], ['/settings', 'Settings', 90], ...navLinks].sort((a, b) => a[2] - b[2]);

export default function Nav() {
  const path = usePath();
  const active = (to) => (to === '/' ? path === '/' || path.startsWith('/chat/') || path.startsWith('/group/') : path === to);
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map(([to, label]) => (
        <a key={to} href={`#${to}`} className={active(to) ? 'active' : ''}>
          {label}
        </a>
      ))}
    </nav>
  );
}

// File: client/src/sidebar/05-nav.jsx
// End of file