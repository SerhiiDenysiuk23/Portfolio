import type { StatEventType } from './events';

/**
 * Sends one statistics event. Fire-and-forget: never throws, never blocks
 * navigation (sendBeacon survives the page being closed or left).
 * The body is sent as text/plain so the beacon needs no CORS preflight.
 */
export function trackEvent(type: StatEventType, details: { target?: string } = {}): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const body = JSON.stringify({
      type,
      path: window.location.pathname,
      target: details.target,
      referrer: document.referrer || undefined,
      source: params.get('utm_source') ?? params.get('ref') ?? undefined,
    });
    const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
    if (!navigator.sendBeacon?.('/api/stats', blob)) {
      void fetch('/api/stats', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch {
    // Statistics must never break the page.
  }
}
