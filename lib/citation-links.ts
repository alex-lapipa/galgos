import type { ArchiveLocale } from './archive-filters';
import type { CitationDestination } from './source-passages';

export function citationHref(destination: CitationDestination, locale: ArchiveLocale) {
  if (!destination) return null;
  const params = new URLSearchParams();
  if (locale === 'en') params.set('lang', locale);
  if (destination.first !== undefined && destination.last !== undefined) {
    params.set('from', String(destination.first));
    params.set('to', String(destination.last));
    return `${destination.path}?${params}#passage`;
  }
  return params.size ? `${destination.path}?${params}` : destination.path;
}
