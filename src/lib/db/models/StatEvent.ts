import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';
import { DEVICES, STAT_EVENT_TYPES, STATS_RETENTION_DAYS } from '@/lib/stats/events';

// One visit-statistics event. No cookies and no IP addresses are stored:
// `visitor` is a hash that changes every day (see src/app/api/stats/route.ts).
const statEventSchema = new Schema(
  {
    type: { type: String, enum: STAT_EVENT_TYPES, required: true },
    /** Page the event happened on, e.g. "/" or "/cv". */
    path: { type: String, required: true, maxlength: 200 },
    /** What was clicked: "telegram", "hero", "TastyHere · code"... */
    target: { type: String, maxlength: 120 },
    /** Referring site's host name ("linkedin.com"); missing = direct or internal. */
    referrer: { type: String, maxlength: 120 },
    /** utm_source / ref query parameter, if any. */
    source: { type: String, maxlength: 60 },
    /** ISO 3166-1 alpha-2 country code from the hosting provider's geo headers. */
    country: { type: String, maxlength: 2 },
    device: { type: String, enum: DEVICES },
    /** Daily-rotating hash of IP + user agent: tells visitors apart within one day only. */
    visitor: { type: String, maxlength: 16 },
    createdAt: { type: Date, default: () => new Date() },
  },
  { collection: 'stat_events', versionKey: false },
);

statEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: STATS_RETENTION_DAYS * 24 * 60 * 60 });
statEventSchema.index({ type: 1, createdAt: -1 });

export type StatEventDoc = InferSchemaType<typeof statEventSchema>;

export const StatEventModel: Model<StatEventDoc> =
  (models.StatEvent as Model<StatEventDoc> | undefined) ?? model<StatEventDoc>('StatEvent', statEventSchema);
