// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/pages/Settings.jsx
// Purpose : The Settings page at "#/settings" (auto-registered by
//           lib/registry.js). It is only a frame: every group of settings is a
//           module in src/plugins/settingsSections (activity, who can reach me,
//           notifications, installing the app ...), shown in file-name order, so a
//           new setting group is ONE new file and this page never changes again.
// =============================================================================
import PageHeader from '../components/PageHeader.jsx';
import { plugins } from '../lib/slots.js';

export const route = { path: '/settings' };

const SECTIONS = plugins('settingsSections');

export default function Settings() {
  return (
    <section className="page">
      <PageHeader title="Settings" />
      <div className="page-body wide">
        {SECTIONS.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </div>
    </section>
  );
}

// File: client/src/pages/Settings.jsx
// End of file