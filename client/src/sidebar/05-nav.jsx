// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/05-nav.jsx
// Purpose : The navigation tabs under the account header. Three fixed entries
//           (Chats, Contacts, Settings) plus every page that declares route.nav in
//           its own file (see lib/nav.js), sorted by order - so a new page appears
//           here without editing this file. Entries marked adminOnly (the Admin
//           console) are shown only when the logged-in user is an administrator;
//           this only hides a link, the server answers 404 to everyone else. The
//           links are plain "#/..." links, so the back button works. "Chats" is
//           highlighted on the home page and in any open direct or group chat; the
//           current page is also announced to screen readers (aria-current).
// =============================================================================
import { navLinks } from '../lib/nav.js';
import { usePath } from '../lib/router.js';
import { useStore } from '../lib/store.js';

const LINKS = [['/', 'Chats', 0, false], ['/contacts', 'Contacts', 10, false], ['/settings', 'Settings', 90, false], ...navLinks].sort((a, b) => a[2] - b[2]);

export default function Nav() {
  const path = usePath();
  const isAdmin = useStore((s) => Boolean(s.me?.isAdmin));
  const active = (to) => (to === '/' ? path === '/' || path.startsWith('/chat/') || path.startsWith('/group/') : path === to);
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.filter(([, , , adminOnly]) => !adminOnly || isAdmin).map(([to, label]) => (
        <a key={to} href={`#${to}`} className={active(to) ? 'active' : ''} aria-current={active(to) ? 'page' : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

// File: client/src/sidebar/05-nav.jsx
// End of file