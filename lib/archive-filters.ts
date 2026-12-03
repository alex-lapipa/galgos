export type ArchiveLocale = 'es' | 'en';
export const archivePeriods = ['all', 'ancient', 'medieval', 'modern', 'recent', 'undated'] as const;
export type ArchivePeriod = typeof archivePeriods[number];

const yearRanges = {
  ancient: [-Infinity, 499],
  medieval: [500, 1499],
  modern: [1500, 1799],
  recent: [1800, Infinity],
} as const;

export function normalizeArchiveText(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

function year(value: string | undefined) {
  if (value === undefined || !/^-?\d{1,5}$/.test(value.trim())) return undefined;
  return Number(value);
}

export function archivePeriod(value: string | undefined): ArchivePeriod {
  return archivePeriods.find(period => period === value) ?? 'all';
}

export function matchesArchivePeriod(start: string | undefined, end: string | undefined, period: ArchivePeriod) {
  if (period === 'all') return true;
  const first = year(start);
  const last = year(end);
  if (first === undefined && last === undefined) return period === 'undated';
  if (period === 'undated') return false;
  const [min, max] = yearRanges[period];
  const a = first ?? last ?? Infinity;
  const b = last ?? a;
  return Math.min(a, b) <= max && Math.max(a, b) >= min;
}

export function archiveLink(path: string, locale: ArchiveLocale, query = '', period: ArchivePeriod = 'all') {
  const params = new URLSearchParams();
  if (locale === 'en') params.set('lang', locale);
  if (query.trim()) params.set('q', query);
  if (period !== 'all') params.set('period', period);
  return params.size ? `${path}?${params}` : path;
}

export function scopedAskLink(document: string, locale: ArchiveLocale) {
  return `/ask?${new URLSearchParams({ lang: locale, document })}`;
}
