// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/components/Shell.jsx
// Purpose : The signed-in layout: a sidebar and a main area. The sidebar is
//           assembled from every module in src/sidebar (see lib/registry.js); the
//           main area shows the page whose route matches the current URL fragment
//           (pages from src/pages), or a "not found" message. On wide screens both
//           are visible; on phones only one at a time (the sidebar at "#/", the page
//           elsewhere), switched by CSS classes. ACCESSIBILITY: a "Skip" button
//           (visible when reached with the keyboard) moves focus straight to the
//           main area, the sidebar and the main area are labelled landmarks, and
//           the "connecting" banner is a polite status message that screen readers
//           announce. A thin banner shows while the realtime connection is down. The
//           page gets a key based on the path, so navigating between chats
//           remounts it cleanly.
// =============================================================================
import { match, usePath } from '../lib/router.js';
import { pages, sidebarSections } from '../lib/registry.js';
import { useStore } from '../lib/store.js';

export default function Shell() {
  const path = usePath();
  const connection = useStore((s) => s.connection);

  let Page = null;
  let params = {};
  for (const p of pages) {
    const found = match(p.path, path);
    if (found) {
      Page = p.Component;
      params = found;
      break;
    }
  }

  return (
    <div className={`shell ${path === '/' ? 'show-side' : 'show-main'}`}>
      <button type="button" className="skip-link" onClick={() => document.getElementById('main-content')?.focus()}>
        Skip to the conversation
      </button>
      <aside className="side" aria-label="Chats and navigation">
        {sidebarSections.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </aside>
      <main className="main" id="main-content" tabIndex={-1}>
        {connection !== 'online' && (
          <div className="banner" role="status">
            Connecting to the server…
          </div>
        )}
        {Page ? (
          <Page key={path} {...params} />
        ) : (
          <div className="empty">
            <h2>Page not found</h2>
            <a href="#/">Back to your chats</a>
          </div>
        )}
      </main>
    </div>
  );
}

// File: client/src/components/Shell.jsx
// End of file