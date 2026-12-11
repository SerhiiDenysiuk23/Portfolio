import 'server-only';
import type { PipelineStage } from 'mongoose';
import { connectToDatabase } from '@/lib/db/connect';
import { StatEventModel } from '@/lib/db/models/StatEvent';
import type { StatEventType } from '@/lib/stats/events';

/** Days and times in the admin are shown in this zone. */
export const STATS_TIME_ZONE = 'Europe/Kyiv';

export const STATS_PERIODS = [7, 30, 90] as const;
export type StatsPeriod = (typeof STATS_PERIODS)[number];

export interface CountRow {
  key: string;
  count: number;
}

export interface DayRow {
  /** YYYY-MM-DD in STATS_TIME_ZONE */
  day: string;
  views: number;
  visitors: number;
}

export interface RecentEvent {
  id: string;
  type: StatEventType;
  path: string;
  target?: string;
  referrer?: string;
  source?: string;
  country?: string;
  device?: string;
  createdAt: string;
}

export interface StatsReport {
  days: StatsPeriod;
  totals: { views: number; visitors: number; cvDownloads: number; contactClicks: number; projectClicks: number };
  daily: DayRow[];
  pages: CountRow[];
  referrers: CountRow[];
  countries: CountRow[];
  devices: CountRow[];
  contacts: CountRow[];
  cvDownloads: CountRow[];
  projectClicks: CountRow[];
  recent: RecentEvent[];
}

const dayKey = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: STATS_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

/** Counts of `field` for events of `type` (missing values grouped under `emptyKey`). */
function countBy(type: StatEventType, field: string, emptyKey: string, limit = 10): PipelineStage.FacetPipelineStage[] {
  return [
    { $match: { type } },
    { $group: { _id: { $ifNull: [`$${field}`, emptyKey] }, count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: limit },
  ];
}

const toRows = (rows: { _id: string; count: number }[]): CountRow[] => rows.map((row) => ({ key: row._id, count: row.count }));

export async function getStatsReport(days: StatsPeriod): Promise<StatsReport> {
  await connectToDatabase();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [facets] = await StatEventModel.aggregate<{
    totals: { _id: StatEventType; count: number }[];
    visitors: { count: number }[];
    daily: { _id: string; views: number; visitors: number }[];
    pages: { _id: string; count: number }[];
    referrers: { _id: string; count: number }[];
    countries: { _id: string; count: number }[];
    devices: { _id: string; count: number }[];
    contacts: { _id: string; count: number }[];
    cvDownloads: { _id: string; count: number }[];
    projectClicks: { _id: string; count: number }[];
  }>([
    { $match: { createdAt: { $gte: since } } },
    {
      $facet: {
        totals: [{ $group: { _id: '$type', count: { $sum: 1 } } }],
        // `visitor` rotates daily, so this counts visitor-days.
        visitors: [{ $match: { type: 'pageview' } }, { $group: { _id: '$visitor' } }, { $count: 'count' }],
        daily: [
          { $match: { type: 'pageview' } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: STATS_TIME_ZONE } },
              views: { $sum: 1 },
              visitorSet: { $addToSet: '$visitor' },
            },
          },
          { $project: { views: 1, visitors: { $size: '$visitorSet' } } },
        ],
        pages: countBy('pageview', 'path', '/'),
        referrers: countBy('pageview', 'referrer', 'Direct'),
        countries: countBy('pageview', 'country', 'Unknown'),
        devices: countBy('pageview', 'device', 'Unknown'),
        contacts: countBy('contact_click', 'target', 'Unknown'),
        cvDownloads: countBy('cv_download', 'target', 'Unknown'),
        projectClicks: countBy('project_click', 'target', 'Unknown'),
      },
    },
  ]);

  const total = (type: StatEventType) => facets.totals.find((row) => row._id === type)?.count ?? 0;

  // One row per calendar day, including days without visits.
  const byDay = new Map(facets.daily.map((row) => [row._id, row]));
  const daily: DayRow[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = dayKey(new Date(Date.now() - i * 24 * 60 * 60 * 1000));
    const row = byDay.get(day);
    daily.push({ day, views: row?.views ?? 0, visitors: row?.visitors ?? 0 });
  }

  const recentDocs = await StatEventModel.find({ createdAt: { $gte: since } })
    .sort({ createdAt: -1 })
    .limit(40)
    .lean();

  return {
    days,
    totals: {
      views: total('pageview'),
      visitors: facets.visitors[0]?.count ?? 0,
      cvDownloads: total('cv_download'),
      contactClicks: total('contact_click'),
      projectClicks: total('project_click'),
    },
    daily,
    pages: toRows(facets.pages),
    referrers: toRows(facets.referrers),
    countries: toRows(facets.countries),
    devices: toRows(facets.devices),
    contacts: toRows(facets.contacts),
    cvDownloads: toRows(facets.cvDownloads),
    projectClicks: toRows(facets.projectClicks),
    recent: recentDocs.map((doc) => ({
      id: String(doc._id),
      type: doc.type as StatEventType,
      path: doc.path,
      target: doc.target ?? undefined,
      referrer: doc.referrer ?? undefined,
      source: doc.source ?? undefined,
      country: doc.country ?? undefined,
      device: doc.device ?? undefined,
      createdAt: (doc.createdAt ?? new Date()).toISOString(),
    })),
  };
}
