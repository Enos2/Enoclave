// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Admin.jsx
// Purpose : The administrator console at "#/admin". It declares route.nav with
//           adminOnly, so the menu shows it only to administrators; people who are
//           not administrators who open the address see "not available" (and every
//           admin API answers 404 to them anyway - this page is only a convenience,
//           the server is the gate). It is a frame with tabs: every tab is a module
//           in src/plugins/adminSections (overview, reports, users, audit trail ...)
//           that exports a title and a component, shown in file-name order, so a new
//           admin tool is ONE new file. Administrators are created only on the
//           server with "npm run admin -- <username>".
// =============================================================================
import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import { plugins } from '../lib/slots.js';
import { useStore } from '../lib/store.js';

export const route = { path: '/admin', nav: { label: 'Admin', order: 95, adminOnly: true } };

const TABS = plugins('adminSections');

export default function Admin() {
  const isAdmin = useStore((s) => Boolean(s.me?.isAdmin));
  const [active, setActive] = useState(TABS[0]?.id);

  if (!isAdmin) {
    return (
      <section className="page">
        <PageHeader title="Admin" />
        <p className="muted pad">This page is not available.</p>
      </section>
    );
  }

  const current = TABS.find((t) => t.id === active) ?? TABS[0];
  return (
    <section className="page">
      <PageHeader title="Admin console" />
      <div className="page-body wide">
        <div className="tabs" role="tablist" aria-label="Admin sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={t.id === current?.id} className={t.id === current?.id ? 'on' : ''} onClick={() => setActive(t.id)}>
              {t.meta.title ?? t.id}
            </button>
          ))}
        </div>
        {current && <current.Component />}
      </div>
    </section>
  );
}

// File: client/src/pages/Admin.jsx
// End of file