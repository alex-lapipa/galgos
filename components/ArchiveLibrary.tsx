'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { archiveLink, archivePeriod, archivePeriods, matchesArchivePeriod, normalizeArchiveText, scopedAskLink, type ArchiveLocale, type ArchivePeriod } from '@/lib/archive-filters';
import { citationHref } from '@/lib/citation-links';
import type { CitationDestination } from '@/lib/source-passages';
import styles from './ArchiveLibrary.module.css';

export type ArchiveRecord = {
  path: string; slug: string; title: string; documentId?: string; status: string;
  evidenceLevel?: string; periodStart?: string; periodEnd?: string; language?: string;
  topics: string[]; geographies: string[]; entities: string[]; people: string[]; dogTypes: string[];
};

type SearchHit = {
  chunk_id: string; title: string; chunk_text: string; line_start: number; line_end: number;
  corpusStatus: string; destination: CitationDestination;
};

const copy = {
  es: {
    library: 'Biblioteca', title: 'Lee las fuentes detrás de la historia.',
    intro: 'Documentos históricos, estudios, obras, leyes y registros reunidos para entender mejor al Galgo Español.',
    catalogue: 'Filtrar el catálogo', hint: 'Busca en títulos y metadatos: temas, personas, lugares y fechas.',
    placeholder: 'Por ejemplo: Salamanca, Roma, arte, abandono…', periodLabel: 'Época',
    periods: { all: 'Todas las épocas', ancient: 'Antigüedad', medieval: 'Edad Media', modern: 'Edad Moderna', recent: 'Siglos XIX–XXI', undated: 'Sin fecha' },
    count: (count: number) => `${count} ${count === 1 ? 'lectura' : 'lecturas'}`, reset: 'Ver todo', read: 'Leer', ask: 'Preguntar sobre esta lectura',
    empty: 'No hemos encontrado una lectura con esos términos.', legacy: 'Legado', canonical: 'Canónico', methodology: 'Metodología',
    searchEvidence: 'Buscar en los pasajes', evidenceHint: 'Busca en el texto del corpus completo. Los filtros del catálogo se aplican solo a la lista de lecturas.',
    evidenceQuery: 'Consulta de evidencia', submit: 'Buscar', loading: 'Buscando en el corpus…', failed: 'No se pudo completar la búsqueda. Inténtalo de nuevo.',
    emptyEvidence: 'No se encontraron pasajes para esta consulta.', passage: 'Abrir pasaje citado', record: 'Abrir registro',
    fallback: 'No hay un registro disponible para este pasaje.',
  },
  en: {
    library: 'Library', title: 'Read the sources behind the history.',
    intro: 'Explore historical documents, studies, artworks, laws and records about the Spanish Galgo.',
    catalogue: 'Filter the catalogue', hint: 'Search titles and metadata: topics, people, places and dates.',
    placeholder: 'For example: Salamanca, Rome, art, abandonment…', periodLabel: 'Period',
    periods: { all: 'All periods', ancient: 'Antiquity', medieval: 'Middle Ages', modern: 'Early modern', recent: '19th–21st centuries', undated: 'Undated' },
    count: (count: number) => `${count} ${count === 1 ? 'reading' : 'readings'}`, reset: 'Show all', read: 'Read', ask: 'Ask about this reading',
    empty: 'No readings match those terms.', legacy: 'Legacy', canonical: 'Canonical', methodology: 'Methodology',
    searchEvidence: 'Search the passages', evidenceHint: 'Search the full text of the corpus. Catalogue filters apply only to the list of readings.',
    evidenceQuery: 'Evidence query', submit: 'Search', loading: 'Searching the corpus…', failed: 'The search could not be completed. Please try again.',
    emptyEvidence: 'No passages found for this query.', passage: 'Open cited passage', record: 'Open record',
    fallback: 'No reading is available for this passage.',
  },
} as const;

function searchableText(record: ArchiveRecord) {
  return normalizeArchiveText([
    record.title, record.periodStart, record.periodEnd, ...record.topics, ...record.geographies,
    ...record.entities, ...record.people, ...record.dogTypes,
  ].filter(Boolean).join(' '));
}

export function ArchiveLibrary({ records }: { records: ArchiveRecord[] }) {
  const params = useSearchParams();
  const locale: ArchiveLocale = params.get('lang') === 'en' ? 'en' : 'es';
  const query = (params.get('q') ?? '').slice(0, 1200);
  const period = archivePeriod(params.get('period') ?? undefined);
  const t = copy[locale];
  const index = useMemo(() => records.map(record => ({ record, text: searchableText(record) })), [records]);
  const terms = normalizeArchiveText(query).split(/\s+/).filter(Boolean);
  const filtered = index.filter(({ record, text }) =>
    terms.every(term => text.includes(term)) && matchesArchivePeriod(record.periodStart, record.periodEnd, period),
  );

  function setFilters(nextQuery: string, nextPeriod: ArchivePeriod) {
    // Replace the current filter URL without navigating on every keystroke.
    const params = new URLSearchParams(window.location.search);
    if (nextQuery) params.set('q', nextQuery);
    else params.delete('q');
    if (nextPeriod === 'all') params.delete('period');
    else params.set('period', nextPeriod);
    window.history.replaceState(null, '', params.size ? `/archive?${params}` : '/archive');
  }

  return <main className={styles.page} lang={locale}>
    <section className={styles.hero}><div><span className="eyebrow">{t.library}</span><h1>{t.title}</h1><p>{t.intro}</p></div></section>
    <section className={`${styles.controls} glass-panel`} aria-label={t.catalogue}>
      <label className={styles.search}>
        <span>{t.catalogue}</span>
        <input type="search" value={query} onChange={event => setFilters(event.target.value, period)}
          maxLength={1200} placeholder={t.placeholder} aria-describedby="catalogue-filter-hint" />
        <small id="catalogue-filter-hint">{t.hint}</small>
      </label>
      <div className={styles.facets}><label><span>{t.periodLabel}</span>
        <select value={period} onChange={event => setFilters(query, archivePeriod(event.target.value))}>
          {archivePeriods.map(value => <option key={value} value={value}>{t.periods[value]}</option>)}
        </select>
      </label></div>
      <div className={styles.controlFoot}><span role="status">{t.count(filtered.length)}</span>
        {(query || period !== 'all') && <button onClick={() => setFilters('', 'all')}>{t.reset}</button>}
      </div>
    </section>
    <EvidenceSearch key={locale} locale={locale} />
    <section className={styles.library} aria-label={t.library}>
      {filtered.map(({ record }, position) => {
        const reading = archiveLink(`/archive/${encodeURIComponent(record.slug)}`, locale, query, period);
        return <article className={styles.card} key={record.path}>
          <div className={styles.index}>{String(position + 1).padStart(2, '0')}</div>
          <div className={styles.cardBody}>
            <div className={styles.chips}>
              <span>{record.status === 'legacy' ? t.legacy : t.canonical}</span>
              {record.evidenceLevel && <span>{record.evidenceLevel.replaceAll('_', ' ')}</span>}
              {(record.periodStart || record.periodEnd) && <span>{[record.periodStart, record.periodEnd].filter(Boolean).join('–')}</span>}
            </div>
            <h2><Link href={reading} lang={record.language}>{record.title}</Link></h2>
            {!!record.topics.length && <div className={styles.tags}>{record.topics.slice(0, 4).map(topic =>
              <button key={topic} onClick={() => setFilters(topic, period)}>{topic}</button>,
            )}</div>}
            <div className={styles.actions}>
              <Link href={reading}>{t.read} →</Link>
              <Link href={scopedAskLink(record.documentId ?? record.path, locale)} prefetch={false}>{t.ask} →</Link>
            </div>
          </div>
        </article>;
      })}
      {!filtered.length && <div className={styles.empty}><strong>{t.empty}</strong><button onClick={() => setFilters('', 'all')}>{t.reset}</button></div>}
    </section>
  </main>;
}

function EvidenceSearch({ locale }: { locale: ArchiveLocale }) {
  const t = copy[locale];
  const [query, setQuery] = useState('');
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'error' } | { status: 'done'; results: SearchHit[] }>({ status: 'idle' });
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const clean = query.trim();
    if (clean.length < 3) return;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ status: 'loading' });
    try {
      const response = await fetch('/api/search', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: clean, limit: 6 }), signal: controller.signal,
      });
      if (!response.ok) throw new Error('Evidence search failed');
      const data: { results: SearchHit[] } = await response.json();
      if (!controller.signal.aborted) setState({ status: 'done', results: data.results });
    } catch {
      if (!controller.signal.aborted) setState({ status: 'error' });
    }
  }

  return <details className={styles.evidence}>
    <summary>{t.searchEvidence}</summary>
    <p>{t.evidenceHint}</p>
    <form onSubmit={submit}>
      <label>{t.evidenceQuery}<input type="search" value={query} onChange={event => setQuery(event.target.value)} maxLength={1200} /></label>
      <button disabled={query.trim().length < 3 || state.status === 'loading'}>{t.submit}</button>
    </form>
    {state.status === 'loading' && <p role="status">{t.loading}</p>}
    {state.status === 'error' && <p role="alert">{t.failed}</p>}
    {state.status === 'done' && (state.results.length ? <ol>{state.results.map(hit => {
      const href = citationHref(hit.destination, locale);
      return <li key={hit.chunk_id}>
        <strong>{hit.title}</strong>
        <p>{hit.chunk_text.slice(0, 420)}{hit.chunk_text.length > 420 ? '…' : ''}</p>
        <small>{hit.corpusStatus === 'methodology' ? t.methodology : hit.corpusStatus === 'legacy' ? t.legacy : hit.corpusStatus === 'canonical' ? t.canonical : null}</small>
        {href ? <Link href={href}>{hit.destination?.first ? t.passage : t.record} →</Link> : <p>{t.fallback}</p>}
      </li>;
    })}</ol> : <p role="status">{t.emptyEvidence}</p>)}
  </details>;
}
