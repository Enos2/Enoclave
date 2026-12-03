// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Security.jsx
// Purpose : The Security page at "#/security" (it declares route.nav, so it
//           appears in the menu by itself). It is only a frame: every section
//           comes from a module in src/plugins/securitySections (the checkup,
//           two-factor authentication, signed-in devices, passphrase, username,
//           data export, account deletion ...), shown in file-name order, so a
//           new security feature is ONE new file and this page never changes.
// =============================================================================
import PageHeader from '../components/PageHeader.jsx';
import { plugins } from '../lib/slots.js';

export const route = { path: '/security', nav: { label: 'Security', order: 80 } };

const SECTIONS = plugins('securitySections');

export default function Security() {
  return (
    <section className="page">
      <PageHeader title="Security" />
      <div className="page-body wide">
        {SECTIONS.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </div>
    </section>
  );
}

// File: client/src/pages/Security.jsx
// End of file