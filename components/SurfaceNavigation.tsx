'use client';

import Link from 'next/link';
import { siteName, siteWordmark } from '@/lib/site';
import { usePathname, useSearchParams } from 'next/navigation';
import styles from './SurfaceNavigation.module.css';

type Locale = 'es' | 'en';
const routes = {
  es: [['Historia', '/es/timeline'], ['Cultura', '/culture'], ['Biblioteca', '/archive'], ['Pregunta', '/ask?lang=es'], ['Galgos de León', '/galgos-de-leon']],
  en: [['History', '/en/timeline'], ['Culture', '/culture?lang=en'], ['Library', '/archive?lang=en'], ['Ask', '/ask?lang=en'], ['Galgos de León', '/galgos-de-leon']],
} as const;

function languageHref(path: string, locale: Locale, question: string | null) {
  if (path.endsWith('/timeline')) return `/${locale}/timeline`;
  if (path.endsWith('/graph')) return `/${locale}/graph`;
  if (path === '/ask') {
    const next = new URLSearchParams({ lang: locale });
    if (question) next.set('q', question);
    return `/ask?${next}`;
  }
  if (path === '/culture' || path === '/archive') return locale === 'en' ? `${path}?lang=en` : path;
  return locale === 'es' ? path : '/en/timeline';
}

export function SurfaceNavigation() {
  const path = usePathname();
  const params = useSearchParams();
  const locale: Locale = path.startsWith('/en/') || (!path.startsWith('/es/') && params.get('lang') === 'en') ? 'en' : 'es';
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
      <div className={styles.editions} aria-label="Idioma / Language">
        {(['es', 'en'] as const).map(language => <Link key={language} href={languageHref(path, language, params.get('q'))}
          hrefLang={language} aria-current={locale === language ? 'true' : undefined}
          aria-label={language === 'es' ? 'Español' : 'English'}>{language.toUpperCase()}</Link>)}
      </div>
    </nav>
  </header>;
}
