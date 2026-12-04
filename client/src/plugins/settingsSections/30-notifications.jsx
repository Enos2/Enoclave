// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/settingsSections/30-notifications.jsx
// Purpose : The "Notifications" group of the Settings page. It explains what a
//           notification is - a short alert that something arrived, with NO message
//           text, only when you are not in the app (muted chats stay silent, calls
//           always ring) - and lets the user turn it on or off for THIS device. The
//           button must be clicked by the user, because browsers only allow the
//           permission question as a reaction to a click. States covered in plain
//           words: the browser cannot do push here (needs HTTPS or localhost; on
//           iPhone/iPad the app must be added to the Home Screen first), the server
//           has not enabled push, permission was blocked in the browser (how to
//           undo it), off, on (with a "Send a test notification" button and "Turn
//           off"). Results and errors appear under the buttons.
// =============================================================================
import { useEffect } from 'react';
import { disablePush, enablePush, refreshPushState, sendTestPush } from '../../actions/push.js';
import Section from '../../components/Section.jsx';
import { useStore } from '../../lib/store.js';

export default function Notifications() {
  const p = useStore((s) => s.push);

  useEffect(() => {
    refreshPushState();
  }, []);

  let body;
  if (!p.supported) {
    body = (
      <p className="muted">
        This browser cannot show push notifications here. They need HTTPS (or localhost) and a supported browser. On iPhone and iPad, add the app to your Home Screen first (see “Install the app” below).
      </p>
    );
  } else if (p.serverEnabled === false) {
    body = <p className="muted">This server has not enabled push notifications.</p>;
  } else if (p.permission === 'denied') {
    body = <p className="notice">Notifications are blocked for this site. Allow them in your browser's site settings (usually the lock icon next to the address), then reload this page.</p>;
  } else {
    body = (
      <>
        <p>{p.subscribed ? '✓ On for this device' : 'Off for this device'}</p>
        <div className="row">
          {!p.subscribed && <button type="button" onClick={enablePush} disabled={p.busy}>Turn on notifications</button>}
          {p.subscribed && <button type="button" className="ghost" onClick={sendTestPush} disabled={p.busy}>Send a test notification</button>}
          {p.subscribed && <button type="button" className="ghost" onClick={disablePush} disabled={p.busy}>Turn off</button>}
        </div>
      </>
    );
  }

  return (
    <Section title="Notifications">
      <p className="muted small">
        A notification only says that something new arrived (“New message”, “New group message”, “Incoming call”) - never the text or who wrote it. You get one only when you are not in the app; muted chats stay silent, calls always ring.
      </p>
      {body}
      {p.message && <p className="ok-note" role="status">{p.message}</p>}
      {p.error && <p className="error" role="alert">{p.error}</p>}
    </Section>
  );
}

// File: client/src/plugins/settingsSections/30-notifications.jsx
// End of file