'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { emitResearchContext } from '@/lib/research-context';
import type { InstitutionalGraph } from '@/lib/institutional-graph';
import { graphSelectionQuery, institutionalGraphView, resolveGraphSelection, type GraphSelection } from '@/lib/institutional-graph-view';
import { InstitutionalExplorerLive } from './InstitutionalExplorerLive';
import { MobileInstitutionalExplorer } from './MobileInstitutionalExplorer';

const breakpoint = '(max-width: 720px)';

function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(breakpoint);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function isMobile() {
  return window.matchMedia(breakpoint).matches;
}

const desktopDuringSsr = () => false;

type Props = {
  locale: 'en' | 'es';
  nodeId?: string;
  edgeId?: string;
};

export function InstitutionalGraphExperience({ locale, nodeId, edgeId }: Props) {
  const mobile = useSyncExternalStore(subscribeMobile, isMobile, desktopDuringSsr);
  const [api, setApi] = useState<InstitutionalGraph | null>(null);
  const [settled, setSettled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/institutional-graph', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Graph unavailable');
      const data: InstitutionalGraph = await response.json();
      if (!controller.signal.aborted) setApi(data);
    }).catch(() => undefined).finally(() => {
      if (!controller.signal.aborted) setSettled(true);
    });
    return () => controller.abort();
  }, []);

  const graph = useMemo(() => institutionalGraphView(api), [api]);
  const selection = useMemo(() => resolveGraphSelection(graph, nodeId, edgeId), [graph, nodeId, edgeId]);

  function select(next: GraphSelection | null) {
    const params = new URLSearchParams(window.location.search);
    params.delete('node');
    params.delete('edge');
    if (next?.kind === 'node') params.set('node', next.node.id);
    if (next?.kind === 'edge') params.set('edge', next.edge.id);
    const query = params.toString();
    const href = query ? `${pathname}?${query}` : pathname;
    if (href === `${pathname}${window.location.search}`) return;
    if (next) emitResearchContext({
      kind: next.kind === 'node' ? 'institution' : 'relationship',
      surface: 'graph',
      label: graphSelectionQuery(graph, next),
      href,
    });
    router.push(href, { scroll: false });
  }

  return <main lang={locale}>
    {settled && !selection && (nodeId || edgeId) && <p role="status">
      {locale === 'es' ? 'La selección del enlace no está disponible.' : 'The linked selection is unavailable.'}
    </p>}
    {mobile
      ? <MobileInstitutionalExplorer locale={locale} graph={graph} live={!!api} selection={selection} select={select} />
      : <div className="graph-desktop"><InstitutionalExplorerLive locale={locale} graph={graph} live={!!api} selection={selection} select={select} /></div>}
  </main>;
}
