'use client';

import Link from 'next/link';
import { useState } from 'react';
import { graphSourceSlug } from '@/lib/institutional-map';
import { graphSelectionQuery, type GraphViewProps } from '@/lib/institutional-graph-view';
import { GraphEdgeProvenance } from './GraphEdgeProvenance';
import { InstitutionalExplorerLive } from './InstitutionalExplorerLive';
import { InstitutionalSupportingPassages } from './InstitutionalSupportingPassages';
import styles from './MobileInstitutionalExplorer.module.css';

const copy = {
  en: {
    kicker: 'Institutional explorer',
    title: 'Start with an institution. Follow the documented relationships.',
    search: 'Search institutions',
    all: 'All institutions',
    relations: 'direct relationships',
    none: 'No direct relationships are stored for this institution.',
    source: 'Canonical source',
    ask: 'Ask the archive',
    map: 'View network map',
    list: 'Return to institutions',
    live: 'Live graph',
    fallback: 'Fallback snapshot',
    noResults: 'No institutions match the search.',
    method: 'These relationships come from stored evidence. Visual proximity, opposition and collaboration imply neither causality nor equal evidence quality.',
  },
  es: {
    kicker: 'Explorador institucional',
    title: 'Empieza por una institución. Sigue las relaciones documentadas.',
    search: 'Buscar instituciones',
    all: 'Todas las instituciones',
    relations: 'relaciones directas',
    none: 'No hay relaciones directas almacenadas para esta institución.',
    source: 'Fuente canónica',
    ask: 'Preguntar al archivo',
    map: 'Ver mapa de red',
    list: 'Volver a instituciones',
    live: 'Grafo en vivo',
    fallback: 'Copia de respaldo',
    noResults: 'No hay instituciones que coincidan con la búsqueda.',
    method: 'Estas relaciones proceden de la evidencia almacenada. La cercanía visual, la oposición y la colaboración no implican causalidad ni evidencia de igual calidad.',
  },
};

export function MobileInstitutionalExplorer(props: GraphViewProps) {
  const { locale, graph, live, selection, select } = props;
  const t = copy[locale];
  const [query, setQuery] = useState('');
  const [mapMode, setMapMode] = useState(false);
  const { nodes, edges } = graph;
  const node = selection?.kind === 'node' ? selection.node : null;
  const edge = selection?.kind === 'edge' ? selection.edge : null;
  const matches = nodes.filter(item => item.label.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const direct = node ? edges.filter(item => item.source === node.id || item.target === node.id) : [];
  const selectedQuery = selection ? graphSelectionQuery(graph, selection) : '';

  if (mapMode) return <div className={styles.mobile}>
    <button className={styles.mapBack} onClick={() => setMapMode(false)}>← {t.list}</button>
    <div className={styles.embeddedMap}><InstitutionalExplorerLive {...props} /></div>
  </div>;

  return <div className={styles.mobile} onKeyDown={event => { if (selection && event.key === 'Escape') select(null); }}>
    <section className={styles.hero}>
      <span className="eyebrow">{t.kicker}</span>
      <h1>{t.title}</h1>
      <div className={styles.status}>
        <span>{nodes.length} {locale === 'es' ? 'nodos' : 'nodes'}</span>
        <span>{edges.length} {locale === 'es' ? 'relaciones' : 'relationships'}</span>
        <span>{live ? t.live : t.fallback}</span>
      </div>
    </section>
    <div className={styles.search}>
      <label><span>{t.search}</span><input value={query} onChange={event => {
        setQuery(event.target.value);
        if (selection) select(null);
      }} /></label>
      <button onClick={() => setMapMode(true)}>{t.map} →</button>
    </div>
    {selection ? <section className={styles.focus}>
      <button className={styles.back} onClick={() => select(null)}>← {t.all}</button>
      {node && <>
        <div className={styles.focusHead}>
          <span>{node.type.replaceAll('_', ' ')}</span>
          <h2>{node.label}</h2>
          {node.stance && <b>{node.stance.replaceAll('_', ' ')}</b>}
          <p>{direct.length} {t.relations}</p>
        </div>
        <div className={styles.relationships}>
          {direct.length === 0 && <p>{t.none}</p>}
          {direct.map(item => {
            const outbound = item.source === node.id;
            const other = nodes.find(n => n.id === (outbound ? item.target : item.source));
            return <button key={item.id} onClick={() => select({ kind: 'edge', edge: item })}>
              <span>{outbound ? '→' : '←'} {item.predicate.replaceAll('_', ' ')}</span>
              <strong>{other?.label}</strong>
            </button>;
          })}
        </div>
      </>}
      {edge && <>
        <div className={styles.focusHead}>
          <h2>{edge.predicate.replaceAll('_', ' ')}</h2>
          <GraphEdgeProvenance edge={edge} locale={locale} />
        </div>
        <div className={styles.relationships}>
          {nodes.filter(n => n.id === edge.source || n.id === edge.target).map(n =>
            <button key={n.id} onClick={() => select({ kind: 'node', node: n })}>
              <span>{n.id === edge.source ? (locale === 'es' ? 'Origen' : 'Source') : (locale === 'es' ? 'Destino' : 'Target')}</span>
              <strong>{n.label}</strong>
            </button>)}
        </div>
      </>}
      <div className={styles.actions}>
        <Link href={`/archive/${graphSourceSlug}?lang=${locale}`}>{t.source} →</Link>
        <Link href={`/ask?lang=${locale}&q=${encodeURIComponent(selectedQuery)}`}>{t.ask} →</Link>
      </div>
      <InstitutionalSupportingPassages locale={locale} query={selectedQuery} />
      <aside className={styles.method}>{t.method}</aside>
    </section> : <section className={styles.list}>
      {matches.length === 0 && <p>{t.noResults}</p>}
      {matches.map(item => <button key={item.id} onClick={() => select({ kind: 'node', node: item })}>
        <div><strong>{item.label}</strong><span>{item.type.replaceAll('_', ' ').toLowerCase()}</span></div>
        <b>{edges.filter(edge => edge.source === item.id || edge.target === item.id).length}</b><small>{t.relations}</small>
      </button>)}
    </section>}
  </div>;
}
