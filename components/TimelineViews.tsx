'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { MobileTimeline } from './MobileTimeline';
import { TimelineExperience } from './TimelineExperience';
import { emitResearchContext } from '@/lib/research-context';
import { timelineEvents, type TimelineEvent } from '@/lib/timeline-data';

const mobileTimelineQuery = '(max-width: 720px)';

function watchTimelineViewport(onChange: () => void) {
  const media = window.matchMedia(mobileTimelineQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function TimelineViews({ locale }: { locale: 'es' | 'en' }) {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const selectedId = new URLSearchParams(query).get('event');
  const selected = timelineEvents.find(event => event.id === selectedId) ?? null;

  function open(event: TimelineEvent) {
    if (event.id === selectedId) return;
    const next = new URLSearchParams(query);
    next.set('event', event.id);
    const href = `${pathname}?${next}`;
    router.push(href, { scroll: false });
    emitResearchContext({ surface: 'timeline', kind: 'event', label: event.title, href, detail: `${event.date} · ${event.evidence}` });
  }

  const close = useCallback(() => {
    const next = new URLSearchParams(query);
    next.delete('event');
    const suffix = next.toString();
    router.replace(suffix ? `${pathname}?${suffix}` : pathname, { scroll: false });
  }, [pathname, query, router]);

  useEffect(() => {
    if (!selected) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [close, selected]);

  const mobile = useSyncExternalStore(watchTimelineViewport,
    () => window.matchMedia(mobileTimelineQuery).matches,
    () => false);
  return <main lang={locale}>
    <MobileTimeline locale={locale} selected={mobile ? selected : null} open={open} close={close} />
    <TimelineExperience locale={locale} selected={mobile ? null : selected} open={open} close={close} />
  </main>;
}
