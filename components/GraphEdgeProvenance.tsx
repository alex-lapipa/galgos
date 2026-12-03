import type { GraphView } from '@/lib/institutional-graph-view';
import styles from './InstitutionalExplorer.module.css';

export function GraphEdgeProvenance({ edge, locale }: { edge: GraphView['edges'][number]; locale: 'es' | 'en' }) {
  const { heading_path, line_start, line_end } = edge.provenance ?? {};
  const heading = typeof heading_path === 'string' ? heading_path : null;
  const lines = typeof line_start === 'number' && typeof line_end === 'number' ? `${line_start}–${line_end}` : null;
  return <p className={styles.caveat}>
    {locale === 'es' ? 'Procedencia' : 'Provenance'}: {edge.repositoryPath}
    {heading && ` · ${heading}`}
    {lines && ` · ${locale === 'es' ? 'líneas' : 'lines'} ${lines}`}
  </p>;
}
