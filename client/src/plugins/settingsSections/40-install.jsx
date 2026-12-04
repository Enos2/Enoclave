// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/40-install.jsx
// Purpose : The "Install the app" group of the Settings page. Installed, the app
//           opens in its own window with its own icon, starts faster and (on
//           iPhone/iPad) can receive notifications. If the browser offers the
//           installation (Chrome, Edge, Android and others fire an install event)
//           an "Install Enoclave" button shows the browser's own dialog; on
//           iPhone/iPad, which has no such button, it explains Share → Add to Home
//           Screen; otherwise it points to the browser menu. When the app already
//           runs installed it says so.
// =============================================================================
import Section from '../../components/Section.jsx';
import { promptInstall, usePwa } from '../../lib/pwa.js';

export default function Install() {
  const pwa = usePwa();
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <Section title="Install the app">
      {pwa.installed ? (
        <p>✓ You are using the installed app.</p>
      ) : (
        <>
          <p className="muted small">Installed, Enoclave opens in its own window with its own icon, starts faster, and starts even without a connection (it then says it cannot reach the server).</p>
          {pwa.canInstall ? (
            <button type="button" onClick={promptInstall}>Install Enoclave</button>
          ) : ios ? (
            <p>On iPhone or iPad: tap the Share button in Safari, then “Add to Home Screen”. Notifications work only for the installed app.</p>
          ) : (
            <p className="muted">Use your browser's menu: “Install Enoclave”, “Install app” or “Add to Home screen”.</p>
          )}
        </>
      )}
    </Section>
  );
}

// File: client/src/plugins/settingsSections/40-install.jsx
// End of file