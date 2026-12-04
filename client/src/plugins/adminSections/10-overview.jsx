// =============================================================================
// Project : Enoclave - private, end-to-end encrypted web chat
// File    : client/src/plugins/adminSections/10-overview.jsx
// Purpose : The Admin console's Overview tab: live numbers about the service and
//           the server, refreshed every 30 seconds and with a Refresh button. USERS:
//           total, new in 24 hours and 7 days, suspended, with two-factor on.
//           ACTIVITY: active sessions, people seen in the last 24 hours, messages in
//           24 hours (direct and group - counted, never read). CONTENT: groups, the
//           space used by stored encrypted files, scheduled messages waiting.
//           MODERATION: open and flagged reports. SERVER: whether the database
//           answers and how fast, uptime, memory, Node version and connection-pool
//           use. Everything is an aggregate: no names, ids or message content ever
//           reach this screen.
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import Section from '../../components/Section.jsx';
import { adminApi } from '../../lib/api-admin.js';
import { formatUptime } from '../../lib/adminutil.js';
import { describeError } from '../../lib/describe.js';
import { formatBytes } from '../../lib/payload.js';

export const title = 'Overview';

function Tile({ value, label }) {
  return (
    <div className="tile">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export default function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, h] = await Promise.all([adminApi.stats(), adminApi.health()]);
      setData({ s: s.stats, h: h.health });
      setError('');
    } catch (err) {
      setError(describeError(err));
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  if (!data) return <Section title="Overview">{error ? <p className="error" role="alert">{error}</p> : <p className="muted">Loading…</p>}</Section>;
  const { s, h } = data;

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <Section title="Users">
        <div className="tiles">
          <Tile value={s.users.total} label="accounts" />
          <Tile value={s.users.last24h} label="new in 24 hours" />
          <Tile value={s.users.last7d} label="new in 7 days" />
          <Tile value={s.users.suspended} label="suspended" />
          <Tile value={s.users.withTwoFactor} label="with two-factor" />
        </div>
      </Section>
      <Section title="Activity">
        <div className="tiles">
          <Tile value={s.activity.activeSessions} label="active sessions" />
          <Tile value={s.activity.activeUsers24h} label="people seen in 24 hours" />
          <Tile value={s.activity.messages24h} label="direct messages in 24 hours" />
          <Tile value={s.activity.groupMessages24h} label="group messages in 24 hours" />
        </div>
      </Section>
      <Section title="Content and moderation">
        <div className="tiles">
          <Tile value={s.content.groups} label="groups" />
          <Tile value={formatBytes(s.content.filesBytes)} label="encrypted files stored" />
          <Tile value={s.content.scheduledPending} label="scheduled messages waiting" />
          <Tile value={s.moderation.openReports} label="open reports" />
          <Tile value={s.moderation.flaggedReports} label="flagged reports" />
        </div>
      </Section>
      <Section title="Server">
        <div className="tiles">
          <Tile value={h.database.ok ? `OK · ${h.database.latencyMs} ms` : 'DOWN'} label="database" />
          <Tile value={formatUptime(h.uptimeSeconds)} label="uptime" />
          <Tile value={`${h.memoryMb} MB`} label="memory" />
          <Tile value={`${h.database.pool.total - h.database.pool.idle}/${h.database.pool.total}`} label={`db connections busy (${h.database.pool.waiting} waiting)`} />
          <Tile value={h.node} label={`Node · ${h.environment}`} />
        </div>
        <button type="button" className="ghost" onClick={load}>Refresh</button>
        <p className="muted small">Updated {new Date(s.generatedAt).toLocaleTimeString()}. All numbers are totals: no names or message content.</p>
      </Section>
    </>
  );
}

// File: client/src/plugins/adminSections/10-overview.jsx
// End of file