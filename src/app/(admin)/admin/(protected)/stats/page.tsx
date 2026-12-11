import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth-guard';
import { getStatsReport, STATS_PERIODS, STATS_TIME_ZONE, type CountRow, type StatsPeriod } from '@/lib/admin/stats';
import { STAT_EVENT_LABELS, STATS_RETENTION_DAYS } from '@/lib/stats/events';
import StatsChart from '@/components/admin/StatsChart';

export const metadata: Metadata = { title: 'Stats' };

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
const countryName = (code: string) => {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
};

const dateTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: STATS_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function CountList({ title, rows, format = (key) => key, empty }: {
  title: string;
  rows: CountRow[];
  format?: (key: string) => string;
  empty: string;
}) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <section className="count-list">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ul>
          {rows.map((row) => (
            <li key={row.key}>
              <span className="count-list__name">{format(row.key)}</span>
              <span className="count-list__value">{row.count}</span>
              <span className="count-list__meter" aria-hidden="true">
                <span style={{ width: `${(row.count / total) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function StatsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  const { days: daysParam } = await searchParams;
  const days = (STATS_PERIODS as readonly number[]).includes(Number(daysParam)) ? (Number(daysParam) as StatsPeriod) : 30;
  const report = await getStatsReport(days);
  const { totals } = report;

  const tiles = [
    { label: 'Page views', value: totals.views },
    { label: 'Visitors (unique per day)', value: totals.visitors },
    { label: 'CV downloads', value: totals.cvDownloads },
    { label: 'Contact clicks', value: totals.contactClicks },
  ];

  return (
    <>
      <div className="stats-header">
        <h1>Stats</h1>
        <nav className="segmented" aria-label="Period">
          {STATS_PERIODS.map((period) => (
            <Link
              key={period}
              href={`/admin/stats?days=${period}`}
              className={period === days ? 'active' : undefined}
              aria-current={period === days ? 'page' : undefined}
            >
              {period} days
            </Link>
          ))}
        </nav>
      </div>
      <p className="muted">
        Visits to the portfolio and the public CV. Your own visits while signed in are not counted. No cookies, no IP
        addresses; events older than {STATS_RETENTION_DAYS} days are deleted.
      </p>

      <section className="stats">
        {tiles.map((tile) => (
          <div key={tile.label} className="stats__item">
            <div className="stats__value">{tile.value.toLocaleString('en-US')}</div>
            <div className="stats__label">{tile.label}</div>
          </div>
        ))}
      </section>

      <StatsChart daily={report.daily} />

      <div className="count-grid">
        <CountList title="Where visitors came from" rows={report.referrers} empty="No visits yet." />
        <CountList title="Pages" rows={report.pages} format={(path) => (path === '/' ? 'Portfolio (/)' : path)} empty="No visits yet." />
        <CountList title="Countries" rows={report.countries} format={countryName} empty="No visits yet." />
        <CountList title="Devices" rows={report.devices} format={capitalize} empty="No visits yet." />
        <CountList title="Contact clicks" rows={report.contacts} format={capitalize} empty="No contact clicks yet." />
        <CountList title="CV downloads, by button" rows={report.cvDownloads} format={capitalize} empty="No downloads yet." />
        <CountList title="Project links" rows={report.projectClicks} empty="No project link clicks yet." />
      </div>

      <section>
        <h2>Recent activity</h2>
        {report.recent.length === 0 ? (
          <p className="muted">Nothing in the last {days} days.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Time ({STATS_TIME_ZONE.split('/')[1]})</th>
                <th>Event</th>
                <th>Details</th>
                <th>From</th>
                <th>Country</th>
                <th>Device</th>
              </tr>
            </thead>
            <tbody>
              {report.recent.map((event) => (
                <tr key={event.id}>
                  <td>{dateTime.format(new Date(event.createdAt))}</td>
                  <td>{STAT_EVENT_LABELS[event.type]}</td>
                  <td>{event.target ?? event.path}</td>
                  <td>{[event.referrer ?? 'Direct', event.source && `(${event.source})`].filter(Boolean).join(' ')}</td>
                  <td>{event.country ? countryName(event.country) : '-'}</td>
                  <td>{event.device ? capitalize(event.device) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
