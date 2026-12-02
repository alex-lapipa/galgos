import type { Metadata } from 'next';

export const siteUrl = 'https://www.querodias.com';
export const siteName = 'GALGOS';
export const siteWordmark = 'GALGO/7';
export const siteDescription = 'Archivo abierto sobre la historia, la cultura y las fuentes del Galgo Español.';

export function localizedSearchPages(path: string) {
  const localized = /^\/(?:en|es)\/(timeline|graph)$/.exec(path);
  return localized ? {
    es: new URL(`/es/${localized[1]}`, siteUrl).href,
    en: new URL(`/en/${localized[1]}`, siteUrl).href,
  } : undefined;
}

export function archiveDocumentPath(slug: string) {
  return `/archive/${encodeURIComponent(slug)}`;
}

export function sourceModificationDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? value
    : undefined;
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const languages = localizedSearchPages(path);
  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: { type: 'website', title, description, url: path, siteName, locale: path.startsWith('/en/') ? 'en_GB' : 'es_ES' },
  };
}

export const publicPages = [
  '/', '/es/timeline', '/en/timeline', '/culture', '/es/graph', '/en/graph',
  '/archive', '/ask', '/atlas', '/galgos-de-leon', '/privacidad', '/cookies',
] as const;
