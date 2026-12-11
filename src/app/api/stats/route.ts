import { createHash } from 'node:crypto';
import { z } from 'zod';
import { isSignedInAdmin } from '@/lib/auth-guard';
import { connectToDatabase } from '@/lib/db/connect';
import { StatEventModel } from '@/lib/db/models/StatEvent';
import { STAT_EVENT_TYPES, type Device } from '@/lib/stats/events';

// Receives visit-statistics beacons from the public pages (src/lib/stats/client.ts).
// Privacy: no cookies; the IP address is only mixed into a hash that changes
// daily, and is never stored. Always answers 204 so the page learns nothing.

const MAX_BODY_BYTES = 2048;

const payloadSchema = z.object({
  type: z.enum(STAT_EVENT_TYPES),
  path: z.string().startsWith('/').max(200),
  target: z.string().trim().max(120).optional(),
  referrer: z.string().max(500).optional(),
  source: z.string().trim().max(60).optional(),
});

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor|curl|wget|python|java\/|httpclient/i;

const noContent = () => new Response(null, { status: 204 });

function deviceFrom(userAgent: string): Device {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(userAgent)) return 'tablet';
  if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

/** Netlify: x-nf-geo (base64 JSON) or x-country; other hosts: their usual headers. */
function countryFrom(headers: Headers): string | undefined {
  let code: string | undefined;
  const geo = headers.get('x-nf-geo');
  if (geo) {
    try {
      code = JSON.parse(Buffer.from(geo, 'base64').toString('utf8'))?.country?.code;
    } catch {
      // ignore malformed header
    }
  }
  code ??= headers.get('x-country') ?? headers.get('x-vercel-ip-country') ?? headers.get('cf-ipcountry') ?? undefined;
  return code && /^[A-Z]{2}$/.test(code) ? code : undefined;
}

function clientIp(headers: Headers): string {
  return (
    headers.get('x-nf-client-connection-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-real-ip') ??
    ''
  );
}

/** Host name of an external referrer; undefined for direct visits and our own pages. */
function referrerHost(referrer: string | undefined, ownHost: string | null): string | undefined {
  if (!referrer) return undefined;
  try {
    const url = new URL(referrer);
    if (url.host === ownHost) return undefined;
    return url.hostname.replace(/^www\./, '').slice(0, 120);
  } catch {
    return undefined;
  }
}

export async function POST(request: Request) {
  try {
    const headers = request.headers;
    const host = headers.get('host');

    // Only beacons sent by our own pages.
    const origin = headers.get('origin');
    if (!origin || new URL(origin).host !== host) return noContent();

    const userAgent = headers.get('user-agent') ?? '';
    if (!userAgent || BOT_PATTERN.test(userAgent)) return noContent();

    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return noContent();
    const parsed = payloadSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return noContent();

    // My own visits while signed in to the admin don't count.
    if (await isSignedInAdmin()) return noContent();

    const { type, path, target, referrer, source } = parsed.data;
    const day = new Date().toISOString().slice(0, 10);
    const visitor = createHash('sha256')
      .update(`${day}|${clientIp(headers)}|${userAgent}|${process.env.AUTH_SECRET ?? ''}`)
      .digest('hex')
      .slice(0, 16);

    await connectToDatabase();
    await StatEventModel.create({
      type,
      path,
      target: target || undefined,
      referrer: referrerHost(referrer, host),
      source: source || undefined,
      country: countryFrom(headers),
      device: deviceFrom(userAgent),
      visitor,
    });
  } catch (error) {
    console.error('[stats] could not record event:', error instanceof Error ? error.message : error);
  }
  return noContent();
}
