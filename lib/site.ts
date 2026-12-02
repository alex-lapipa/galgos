import type { Metadata } from 'next';

export const siteUrl = 'https://www.querodias.com';
export const siteName = 'GALGOS';
export const siteWordmark = 'GALGO/7';
export const siteDescription = 'Archivo abierto sobre la historia, la cultura y las fuentes del Galgo Español.';

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const localized = /^\/(?:en|es)\/(timeline|graph)$/.exec(path);
  const languages = localized ? { es: `/es/${localized[1]}`, en: `/en/${localized[1]}` } : undefined;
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
