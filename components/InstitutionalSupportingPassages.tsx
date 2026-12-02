'use client';

import Link from 'next/link';
import { citationHref } from '@/lib/citation-links';
import type { CitationDestination } from '@/lib/source-passages';

import { useEffect, useState } from 'react';
import { institutionalSourcePath } from '@/lib/institutional-map';
import styles from './InstitutionalExplorer.module.css';

type ContextDocument = {
  chunkId: string;
  title: string;
  repositoryPath: string;
  heading: string;
  lineStart: number;
  lineEnd: number;
  excerpt: string;
  destination?: CitationDestination;
};

const copy = {
  en: {
    title: 'Related passages',
    loading: 'Searching the archive…',
    error: 'Related passages could not be loaded.',
    empty: 'No related passages found in the institutional sources.',
    lines: 'lines',
  },
  es: {
    title: 'Pasajes relacionados',
    loading: 'Buscando en el archivo…',
    error: 'No se pudieron cargar los pasajes relacionados.',
    empty: 'No se han encontrado pasajes relacionados en las fuentes institucionales.',
    lines: 'líneas',
  },
};

export function InstitutionalSupportingPassages({ locale, query }: { locale: 'es' | 'en'; query: string }) {
  const t = copy[locale];
  const [context, setContext] = useState<{ query: string; documents: ContextDocument[] | null }>();
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/institutional-context', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    }).then(async response => {
      if (!response.ok) throw new Error('Context unavailable');
      const { documents } = await response.json() as { documents: ContextDocument[] };
      if (controller.signal.aborted) return;
      setContext({
        query,
        documents: documents.filter(doc => doc.repositoryPath === institutionalSourcePath ||
          doc.repositoryPath.startsWith('compass_artifact_')).slice(0, 4),
      });
    }).catch(() => {
      if (!controller.signal.aborted) setContext({ query, documents: null });
    });
    return () => controller.abort();
  }, [query]);

  return <section className={styles.passages} aria-label={t.title}>
    {context?.query !== query ? <p role="status">{t.loading}</p> :
      context.documents === null ? <p role="status">{t.error}</p> :
        context.documents.length === 0 ? <p>{t.empty}</p> :
          context.documents.map((d, index) => {
            const href = d.destination ? citationHref(d.destination, locale) : null;
            return <article key={d.chunkId}>
            <div className={styles.rank} aria-hidden="true">{String(index + 1).padStart(2, '0')}</div>
            <div>
              <strong>{href ? <Link href={href}>{d.heading || d.title}</Link> : d.heading || d.title}</strong>
              <p>{d.excerpt}</p>
              <small>{d.repositoryPath} · {t.lines} {d.lineStart}–{d.lineEnd}</small>
            </div>
          </article>})}
  </section>;
}
