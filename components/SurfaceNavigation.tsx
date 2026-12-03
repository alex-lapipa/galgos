'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { siteName, siteWordmark } from '@/lib/site';
import styles from './SurfaceNavigation.module.css';

type Locale = 'es' | 'en';
const routes = {
  es: [['Historia', '/es/timeline'], ['Cultura', '/culture'], ['Biblioteca', '/archive'], ['Pregunta', '/ask?lang=es'], ['Galgos de León', '/galgos-de-leon']],
  en: [['History', '/en/timeline'], ['Culture', '/culture'], ['Library', '/archive?lang=en'], ['Ask', '/ask?lang=en'], ['Galgos de León', '/galgos-de-leon']],
} as const;

function languageHref(path: string, locale: Locale, query: string) {
  const next = new URLSearchParams(query);
  if (/^\/(es|en)\/(timeline|graph)$/.test(path)) {
    next.delete('lang');
    const qs = next.toString();
    return `/${locale}/${path.split('/')[2]}${qs ? `?${qs}` : ''}`;
  }
  if (path === '/ask' || path === '/archive' || path.startsWith('/archive/')) {
    if (path === '/ask' || locale === 'en') next.set('lang', locale);
    else next.delete('lang');
    const qs = next.toString();
    return qs ? `${path}?${qs}` : path;
  }
  return locale === 'es' ? path : '/en/timeline';
}

export function SurfaceNavigation() {
  const path = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const translatedQueryPage = path === '/ask' || path === '/archive' || path.startsWith('/archive/');
  const locale: Locale = path.startsWith('/en/') || (translatedQueryPage && params.get('lang') === 'en') ? 'en' : 'es';
  const researchMenu = useRef<HTMLDetailsElement>(null);
  const researchToggle = useRef<HTMLElement>(null);
  const researchLinks = [
    [locale === 'es' ? 'Grafo institucional' : 'Institutional graph', `/${locale}/graph`],
    [locale === 'es' ? 'Atlas de arte y objetos' : 'Art and objects atlas', '/atlas'],
  ] as const;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function closeResearch() {
    if (researchMenu.current) researchMenu.current.open = false;
  }

  return <header className={styles.header}>
    <nav className={styles.nav} aria-label={locale === 'es' ? 'Navegación principal' : 'Main navigation'}>
      <Link className={styles.home} href="/" aria-label={locale === 'es' ? `${siteName} · Inicio` : `${siteName} · Home`}>{siteWordmark}</Link>
      <div className={styles.links}>
        {routes[locale].map(([label, href]) => {
          const base = href.split('?')[0];
          const current = path === base || path.startsWith(`${base}/`);
          return <Link key={href} href={href} aria-current={current ? 'page' : undefined}>{label}</Link>;
        })}
      </div>
      <details className={styles.research} ref={researchMenu} onKeyDown={event => {
        if (event.key === 'Escape') {
          closeResearch();
          researchToggle.current?.focus();
        }
      }}>
        <summary ref={researchToggle}>{locale === 'es' ? 'Investigación' : 'Research'}</summary>
        <div className={styles.researchLinks}>
          {researchLinks.map(([label, href]) => <Link key={href} href={href}
            aria-current={path === href ? 'page' : undefined} onClick={closeResearch}>{label}</Link>)}
        </div>
      </details>
      <div className={styles.editions} aria-label="Idioma / Language">
        {(['es', 'en'] as const).map(language => <Link key={language} href={languageHref(path, language, query)}
          hrefLang={language} aria-current={locale === language ? 'true' : undefined}
          aria-label={language === 'es' ? 'Español' : 'English'}>{language.toUpperCase()}</Link>)}
      </div>
    </nav>
  </header>;
}
