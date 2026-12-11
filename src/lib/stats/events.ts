// Visit statistics: what the site records. Shared by the tracker, the API route and the admin.

export const STAT_EVENT_TYPES = ['pageview', 'cv_download', 'contact_click', 'project_click'] as const;

export type StatEventType = (typeof STAT_EVENT_TYPES)[number];

export const STAT_EVENT_LABELS: Record<StatEventType, string> = {
  pageview: 'Page view',
  cv_download: 'CV download',
  contact_click: 'Contact click',
  project_click: 'Project link',
};

export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;

export type Device = (typeof DEVICES)[number];

/** Events older than this are removed by a TTL index. */
export const STATS_RETENTION_DAYS = 365;
