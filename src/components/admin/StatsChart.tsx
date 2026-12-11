import type { DayRow } from '@/lib/admin/stats';

const shortDate = (day: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));

/** Clean axis maxima whose half is a whole number too: 2, 4, 6, 8, 10, 12, 20, 30, 40, 50, 60, 80, 100, 120... */
const NICE_MAXIMA = [0, 1, 2, 3, 4, 5]
  .flatMap((power) => [1, 1.2, 1.5, 2, 3, 4, 5, 6, 8].map((step) => Math.round(step * 10 ** power)))
  .filter((value) => value >= 2 && value % 2 === 0);

/** Smallest clean maximum that fits the data: 1 -> 2, 5 -> 6, 23 -> 30, 140 -> 150. */
function niceMax(value: number): number {
  return NICE_MAXIMA.find((max) => max >= value) ?? Math.ceil(value / 2) * 2;
}

/**
 * Page views per day as columns (one series, so no legend). Each column has a
 * hover / focus tooltip with views and visitors; the same numbers are in the
 * table under "Show as table".
 */
export default function StatsChart({ daily }: { daily: DayRow[] }) {
  const max = niceMax(Math.max(0, ...daily.map((row) => row.views)));
  const labelEvery = Math.ceil(daily.length / 7);

  return (
    <figure className="chart">
      <figcaption className="chart__title">Page views per day</figcaption>
      <div className="chart__plot">
        <div className="chart__axis" aria-hidden="true">
          <span>{max}</span>
          <span>{max / 2}</span>
          <span>0</span>
        </div>
        <ol className="chart__bars" style={{ '--days': daily.length } as React.CSSProperties}>
          {daily.map((row, index) => {
            const label = `${shortDate(row.day)}: ${row.views} ${row.views === 1 ? 'view' : 'views'}, ${row.visitors} ${row.visitors === 1 ? 'visitor' : 'visitors'}`;
            return (
              <li key={row.day} className="chart__slot">
                <span className="chart__hit" tabIndex={0} aria-label={label} data-tip={label}>
                  {row.views > 0 && <span className="chart__bar" style={{ height: `${(row.views / max) * 100}%` }} />}
                </span>
                {(index % labelEvery === 0 || index === daily.length - 1) && (
                  <span className="chart__tick" aria-hidden="true">
                    {shortDate(row.day)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <details className="chart__table">
        <summary>Show as table</summary>
        <table className="table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Page views</th>
              <th>Visitors</th>
            </tr>
          </thead>
          <tbody>
            {[...daily].reverse().map((row) => (
              <tr key={row.day}>
                <td>{shortDate(row.day)}</td>
                <td>{row.views}</td>
                <td>{row.visitors}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
