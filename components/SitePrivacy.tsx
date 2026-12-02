'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { analyticsId, externalReferrerOrigin, researchPagePath, tagManagerEvent, tagManagerId } from '@/lib/analytics';
import { siteUrl } from '@/lib/site';
import styles from './SiteShell.module.css';

type Preference = { analytics: boolean; media: boolean };
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  galgosAnalyticsConsent?: boolean;
};

const key = 'galgos-privacy-v1';
const change = 'galgos-privacy-change';
const denied: Preference = { analytics: false, media: false };
let temporary: string | null = null;
const measurementId = analyticsId(process.env.NEXT_PUBLIC_GALGOS_GA_ID);
const containerId = tagManagerId(process.env.NEXT_PUBLIC_GALGOS_GTM_ID);
const analyticsHostname = new URL(siteUrl).hostname;

function rawPreference() {
  if (temporary !== null) return temporary;
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function subscribe(listener: () => void) {
  window.addEventListener(change, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(change, listener);
    window.removeEventListener('storage', listener);
  };
}

function decode(raw: string | null) {
  if (!raw) return denied;
  try {
    const value = JSON.parse(raw);
    return { analytics: value.analytics === true, media: value.media === true };
  } catch {
    return denied;
  }
}

function usePreference() {
  const raw = useSyncExternalStore(subscribe, rawPreference, () => null);
  return { chosen: raw !== null, ...decode(raw) };
}

function setPreference(value: Preference) {
  const previouslyEnabled = decode(rawPreference()).analytics;
  const raw = JSON.stringify(value);
  try { localStorage.setItem(key, raw); temporary = null; }
  catch { temporary = raw; }
  if (previouslyEnabled && !value.analytics && measurementId) {
    Object.assign(window, { [`ga-disable-${measurementId}`]: true });
    const suffix = measurementId.slice(2);
    for (const name of ['_ga', `_ga_${suffix}`]) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
      if (location.hostname.endsWith('querodias.com')) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=querodias.com; SameSite=Lax`;
      }
    }
    const browser = window as AnalyticsWindow;
    if (containerId && browser.galgosAnalyticsConsent) {
      browser.galgosAnalyticsConsent = false;
      if (temporary === null) {
        location.reload();
        return;
      }
    }
  }
  window.dispatchEvent(new Event(change));
}

export function ConsentControls({ label = 'Preferencias de privacidad' }: { label?: string } = {}) {
  const { analytics, media } = usePreference();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const analyticsInput = useRef<HTMLInputElement>(null);
  const mediaInput = useRef<HTMLInputElement>(null);

  function open() {
    if (analyticsInput.current) analyticsInput.current.checked = analytics;
    if (mediaInput.current) mediaInput.current.checked = media;
    dialog.current?.showModal();
  }

  return <>
    <button type="button" onClick={open} aria-haspopup="dialog">{label}</button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}>
      <h2 id={titleId}>Preferencias de privacidad</h2>
      <p>Elige qué servicios opcionales quieres usar. <Link href="/cookies">Información sobre cookies</Link>.</p>
      <label><input ref={analyticsInput} type="checkbox" disabled={!measurementId} />
        {measurementId ? 'Medición de uso' : 'Medición de uso · no habilitada'}</label>
      <label><input ref={mediaInput} type="checkbox" /> Reproductores de vídeo externos</label>
      <div className={styles.actions}>
        <button type="button" onClick={() => {
          setPreference({ analytics: !!analyticsInput.current?.checked, media: !!mediaInput.current?.checked });
          dialog.current?.close();
        }}>Guardar</button>
        <button type="button" onClick={() => { setPreference(denied); dialog.current?.close(); }}>Rechazar todo</button>
        <button type="button" onClick={() => dialog.current?.close()}>Cerrar</button>
      </div>
    </dialog>
  </>;
}

export function PrivacyBanner() {
  const { chosen } = usePreference();
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated || chosen) return null;
  return <section className={styles.banner} aria-labelledby="privacy-banner-title">
    <h2 id="privacy-banner-title">Tu privacidad</h2>
    <p>Los servicios opcionales requieren tu permiso. Puedes cambiarlo en cualquier momento. <Link href="/cookies">Cookies y preferencias</Link>.</p>
    <div className={styles.actions}>
      <button type="button" onClick={() => setPreference({ analytics: !!measurementId, media: true })}>Aceptar</button>
      <button type="button" onClick={() => setPreference(denied)}>Rechazar</button>
      <ConsentControls label="Configurar" />
    </div>
  </section>;
}

export function ExternalVideo() {
  const { media } = usePreference();
  if (!media) return <p><a href="https://www.youtube.com/watch?v=jLGCoIqoDnc" rel="noreferrer">Ver el documental en YouTube</a></p>;
  return <iframe
    src="https://www.youtube-nocookie.com/embed/jLGCoIqoDnc"
    title="Documental Yo Galgo"
    loading="lazy"
    referrerPolicy="no-referrer"
    allow="encrypted-media; picture-in-picture"
    allowFullScreen
  />;
}

type EventName = 'ask_complete' | 'archive_open' | 'citation_open' | 'galgos_de_leon_exit';
export function recordResearchEvent(name: EventName, result?: 'ok' | 'error') {
  if (!measurementId || location.hostname !== analyticsHostname || !decode(rawPreference()).analytics) return;
  const analytics = window as AnalyticsWindow;
  if (containerId) {
    if (analytics.galgosAnalyticsConsent) {
      analytics.dataLayer?.push(tagManagerEvent(name, location.pathname, externalReferrerOrigin(document.referrer), result));
    }
    return;
  }
  analytics.gtag?.('event', name, {
    page_location: researchPagePath(location.pathname),
    ...(result ? { result } : {}),
  });
}

export function SiteAnalytics() {
  const { analytics } = usePreference();
  const pathname = usePathname();
  const lastView = useRef('');
  useEffect(() => {
    if (!measurementId || location.hostname !== analyticsHostname) return;
    const browser = window as AnalyticsWindow;
    if (!analytics) {
      Object.assign(window, { [`ga-disable-${measurementId}`]: true });
      if (containerId && browser.galgosAnalyticsConsent) {
        browser.galgosAnalyticsConsent = false;
        // A stored denial also covers revocation from another tab.
        try {
          const stored = localStorage.getItem(key);
          if (stored && !decode(stored).analytics) location.reload();
        } catch {}
      }
      lastView.current = '';
      return;
    }
    Object.assign(window, { [`ga-disable-${measurementId}`]: false });
    const referrer = lastView.current || externalReferrerOrigin(document.referrer);
    const url = researchPagePath(pathname);
    if (containerId) {
      browser.dataLayer ??= [];
      browser.galgosAnalyticsConsent = true;
      if (!document.getElementById('galgos-tag-manager')) {
        browser.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        browser.dataLayer.push(tagManagerEvent('galgos_analytics_ready', pathname, referrer));
        const script = document.createElement('script');
        script.id = 'galgos-tag-manager';
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
        document.head.append(script);
      }
      if (lastView.current !== url) {
        lastView.current = url;
        browser.dataLayer.push(tagManagerEvent('page_view', pathname, referrer));
        if (pathname.startsWith('/archive/')) browser.dataLayer.push(tagManagerEvent('archive_open', pathname, referrer));
      }
      return;
    }
    if (!browser.gtag) {
      browser.dataLayer = browser.dataLayer ?? [];
      browser.gtag = function () { browser.dataLayer?.push(arguments); };
      browser.gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      });
      browser.gtag('set', 'ads_data_redaction', true);
      browser.gtag('js', new Date());
      browser.gtag('config', measurementId, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: researchPagePath(pathname), page_referrer: referrer,
      });
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(script);
    }
    if (lastView.current !== url) {
      lastView.current = url;
      browser.gtag('event', 'page_view', { page_location: url, page_referrer: referrer });
      if (pathname.startsWith('/archive/')) recordResearchEvent('archive_open');
    }
  }, [analytics, pathname]);
  return null;
}

export function AssociationLink({ children }: { children: React.ReactNode }) {
  return <a href="https://galgosdeleon.es/" rel="noreferrer"
    onClick={() => recordResearchEvent('galgos_de_leon_exit')}>{children}</a>;
}
