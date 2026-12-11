'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/stats/client';
import { STAT_EVENT_TYPES, type StatEventType } from '@/lib/stats/events';

// Pages already counted in this page load (React StrictMode runs effects twice in dev).
const counted = new Set<string>();

const isEventType = (value: string | undefined): value is StatEventType =>
  !!value && (STAT_EVENT_TYPES as readonly string[]).includes(value);

/**
 * Counts a page view on mount, and clicks on elements marked with
 * data-track-type / data-track-target (contacts, project links...).
 */
export default function StatsTracker() {
  useEffect(() => {
    const path = window.location.pathname;
    if (!counted.has(path)) {
      counted.add(path);
      trackEvent('pageview');
    }

    const onClick = (event: MouseEvent) => {
      const element = (event.target as Element | null)?.closest<HTMLElement>('[data-track-type]');
      const type = element?.dataset.trackType;
      if (element && isEventType(type)) {
        trackEvent(type, { target: element.dataset.trackTarget });
      }
    };
    // Capture phase + auxclick: also counts middle-clicks and links that open new tabs.
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);

  return null;
}
