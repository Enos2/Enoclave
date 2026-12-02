// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/sidebar/05-nav.jsx
// Purpose : The navigation tabs under the account header: Chats, Contacts and
//           Settings (plain links to "#/", "#/contacts", "#/settings", so the
//           back button works). "Chats" is highlighted on the home page and in
//           any open chat. More entries are added by later features by editing
//           the LINKS list.
// =============================================================================
import { usePath } from '../lib/router.js';

const LINKS = [
  ['/', 'Chats'],
  ['/contacts', 'Contacts'],
  ['/settings', 'Settings'],
];

export default function Nav() {
  const path = usePath();
  const active = (to) => (to === '/' ? path === '/' || path.startsWith('/chat/') : path === to);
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