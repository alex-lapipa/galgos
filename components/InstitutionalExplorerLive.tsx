'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { graphSourceSlug } from '@/lib/institutional-map';
import { graphSelectionQuery, type GraphViewProps } from '@/lib/institutional-graph-view';
import { GraphEdgeProvenance } from './GraphEdgeProvenance';
import { InstitutionalSupportingPassages } from './InstitutionalSupportingPassages';
import styles from './InstitutionalExplorer.module.css';

type View = 'landscape' | 'law' | 'rescue' | 'governance';

const typeColor:Record<string,string>={RESCUE_SHELTER:'var(--galgo-cyan)',RESCUE_NETWORK_INTL:'var(--galgo-blue)',HUNTING_FEDERATION:'var(--galgo-orange)',BREED_KENNEL_CLUB:'var(--galgo-gold)',GOVERNMENT_AGENCY:'var(--galgo-red)',UMBRELLA_COALITION:'var(--galgo-cyan)',POLITICAL_PARTY:'var(--galgo-red)',ADVOCACY_POLICY:'var(--galgo-cyan)',LEGAL:'var(--galgo-blue)',VETERINARY_SCIENTIFIC:'var(--galgo-gold)',LAW:'var(--galgo-red)',POLICY:'var(--galgo-red)',EVENT:'var(--galgo-orange)'};
const edgeDash:Record<string,string>={OPPOSED_TO:'7 6',PARTNER_OF:'0',FUNDER_OF:'2 5',COLLABORATES_WITH:'4 4',MEMBER_OF:'0',HOSTS_EVENT:'0',REGULATES_VIA:'10 4'};
const copy={
 en:{kicker:'Institutional landscape · live evidence graph',title:'The galgo sits inside several systems at once.',dek:'The relationship layer is loaded read-only from Neon. Position remains a presentation choice and is never treated as evidence.',live:'Live Neon graph',fallback:'Deterministic fallback',views:{landscape:'Landscape',law:'Ley 7/2023',rescue:'Rescue network',governance:'Governance'},search:'Search institutions',relations:'Relationships',stances:'Stances',source:'Evidence & provenance',empty:'Select a node or relationship to inspect its supporting corpus passages.',ask:'Ask the archive',archive:'Open canonical source',direct:'Direct relationships',method:'How to read this map',methodText:'Position is presentation-only. Edges are explicit stored relationships. OPPOSED_TO does not imply equal power, evidence quality, moral equivalence or causality.',all:'All',anti:'Anti-hunting',pro:'Pro-hunting',reg:'Regulatory',welfare:'Welfare / neutral',noResults:'No institutions match the active filters.'},
 es:{kicker:'Paisaje institucional · grafo de evidencia en vivo',title:'El galgo habita varios sistemas a la vez.',dek:'La capa de relaciones se carga en modo lectura desde Neon. La posición sigue siendo una decisión de presentación y nunca evidencia.',live:'Grafo Neon en vivo',fallback:'Respaldo determinista',views:{landscape:'Panorama',law:'Ley 7/2023',rescue:'Red de rescate',governance:'Gobernanza'},search:'Buscar instituciones',relations:'Relaciones',stances:'Posiciones',source:'Evidencia y procedencia',empty:'Selecciona un nodo o relación para consultar los pasajes que la respaldan.',ask:'Preguntar al archivo',archive:'Abrir fuente canónica',direct:'Relaciones directas',method:'Cómo leer este mapa',methodText:'La posición es solo presentación. Las líneas son relaciones explícitas almacenadas. OPPOSED_TO no implica igual poder, calidad de evidencia, equivalencia moral ni causalidad.',all:'Todo',anti:'Anti-caza',pro:'Pro-caza',reg:'Regulatorio',welfare:'Bienestar / neutral',noResults:'Ninguna institución coincide con los filtros activos.'}
} as const;
const viewIds: Record<Exclude<View, 'landscape'>, Set<string>> = {
  law: new Set(['law', 'exemption', 'dgda', 'rfec', 'nac', 'pacma', 'anima', 'cas', 'sos-galgos']),
  rescue: new Set(['sos-galgos', 'scooby', 'fbm', 'gds', 'gdsur', 'g112', 'carlota', 'gin', 'grin', 'project-galgo', 'sage', 'intercids', 'pacma']),
  governance: new Set(['feg', 'rfec', 'rsce', 'cnge', 'fci', 'dgda', 'mapa', 'seprona', 'law', 'exemption', 'championship']),
};

export function InstitutionalExplorerLive({ locale, graph, live, selection, select }: GraphViewProps) {
 const t = copy[locale];
 const [view, setView] = useState<View>('landscape');
 const [query, setQuery] = useState('');
 const [stance, setStance] = useState('ALL');
 const [relation, setRelation] = useState('ALL');
 const {nodes:allNodes, edges:allEdges} = graph;
 const byId = useMemo(() => new Map(allNodes.map(node => [node.id, node])), [allNodes]);
 const predicates = useMemo(() => [...new Set(allEdges.map(e => e.predicate))], [allEdges]);
 const nodes = useMemo(() => allNodes.filter(n =>
   (view === 'landscape' || (n.legacyId && viewIds[view].has(n.legacyId))) &&
   (!query || n.label.toLowerCase().includes(query.toLowerCase())) &&
   (stance === 'ALL' || n.stance === stance)), [allNodes, view, query, stance]);
 const nodeIds = useMemo(() => new Set(nodes.map(n => n.id)), [nodes]);
 const edges = useMemo(() => allEdges.filter(e =>
   nodeIds.has(e.source) && nodeIds.has(e.target) &&
   (relation === 'ALL' || e.predicate === relation)), [allEdges, nodeIds, relation]);
 const selectedNode = selection?.kind === 'node' ? selection.node : null;
 const selectedEdge = selection?.kind === 'edge' ? selection.edge : null;
 const direct = selectedNode ? allEdges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id) : [];
 const selQuery = selection ? graphSelectionQuery(graph, selection) : '';
 return <div className={styles.page} onKeyDown={event => {
   if (selection && event.key === 'Escape') select(null);
 }}>
   <section className={styles.hero}>
     <span className="eyebrow">{t.kicker}</span>
     <h1>{t.title}</h1>
     <p>{t.dek}</p>
     <div className={styles.heroMeta}>
       <span>{allNodes.length} {locale === 'es' ? 'nodos' : 'nodes'}</span>
       <span>{allEdges.length} {locale === 'es' ? 'relaciones' : 'relationships'}</span>
       <span>{live ? t.live : t.fallback}</span>
     </div>
   </section>
   <section className={`${styles.toolbar} glass-panel`}>
     <div className={styles.viewTabs}>
       {(Object.keys(t.views) as View[]).map(v =>
         <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
           className={view === v ? styles.active : ''}>{t.views[v]}</button>)}
     </div>
     <label className={styles.search}>
       <span>{t.search}</span>
       <input value={query} onChange={event => setQuery(event.target.value)} />
     </label>
     <div className={styles.filters}>
       <label>
         <span>{t.stances}</span>
         <select value={stance} onChange={event => setStance(event.target.value)}>
           <option value="ALL">{t.all}</option>
           <option value="ANTI_HUNTING">{t.anti}</option>
           <option value="PRO_HUNTING">{t.pro}</option>
           <option value="REGULATORY">{t.reg}</option>
           <option value="WELFARE_NEUTRAL">{t.welfare}</option>
         </select>
       </label>
       <label>
         <span>{t.relations}</span>
         <select value={relation} onChange={event => setRelation(event.target.value)}>
           <option value="ALL">{t.all}</option>
           {predicates.map(p => <option key={p}>{p}</option>)}
         </select>
       </label>
     </div>
   </section>
   <section className={styles.workspace}>
     <div className={styles.canvasWrap}>
       <svg className={styles.edges} viewBox="0 0 1000 760" preserveAspectRatio="none" aria-hidden="true">
         <defs>
           <marker id="arrow-live" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
             <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
           </marker>
         </defs>
         {edges.map(edge => {
           const source = byId.get(edge.source)!;
           const target = byId.get(edge.target)!;
           return <line key={edge.id} x1={source.x * 10} y1={source.y * 7.6} x2={target.x * 10} y2={target.y * 7.6}
             className={`${styles.edge} ${styles[`edge_${edge.predicate}`] ?? ''}`}
             strokeDasharray={edgeDash[edge.predicate] ?? '0'} markerEnd="url(#arrow-live)" />;
         })}
       </svg>
       {edges.map(edge => {
         const source = byId.get(edge.source)!;
         const target = byId.get(edge.target)!;
         return <button key={edge.id} className={styles.edgeHit}
           style={{ left: `${(source.x + target.x) / 2}%`, top: `${(source.y + target.y) / 2}%` }}
           onClick={() => select({ kind: 'edge', edge })} aria-pressed={selectedEdge?.id === edge.id}
           aria-label={`${source.label} ${edge.predicate} ${target.label}`}>
           <span>{edge.predicate.replaceAll('_', ' ')}</span>
         </button>;
       })}
       {nodes.map(node =>
         <button key={node.id} onClick={() => select({ kind: 'node', node })} aria-pressed={selectedNode?.id === node.id}
           className={`${styles.node} ${selectedNode?.id === node.id ? styles.nodeActive : ''}`}
           style={{ left: `${node.x}%`, top: `${node.y}%`, '--node-color': typeColor[node.type] ?? 'var(--ice)' } as React.CSSProperties}>
           <i /><span className={styles.nodeLabel}>{node.label}</span>
           <small>{node.type.replaceAll('_', ' ').toLowerCase()}</small>
         </button>)}
       {!nodes.length && <div className={styles.noResults}>{t.noResults}</div>}
     </div>
     <aside className={styles.drawer} aria-label={t.source}>
       <div className={styles.drawerHeader}>
         <span>{t.source}</span>
         {selection && <button onClick={() => select(null)} aria-label={locale === 'es' ? 'Cerrar selección' : 'Close selection'}>×</button>}
       </div>
       {selection ? <div className={styles.detail}>
         {selectedNode && <>
           <span className={styles.kind}>{selectedNode.type.replaceAll('_', ' ')}</span>
           <h2>{selectedNode.label}</h2>
           {selectedNode.stance && <span className={styles.stance}>{selectedNode.stance.replaceAll('_', ' ')}</span>}
           <h3>{t.direct}</h3>
           <div className={styles.direct}>
             {direct.map(edge =>
               <button key={edge.id} onClick={() => select({ kind: 'edge', edge })}>
                 <b>{edge.predicate.replaceAll('_', ' ')}</b>
                 <span>{byId.get(edge.source === selectedNode.id ? edge.target : edge.source)?.label}</span>
               </button>)}
           </div>
         </>}
         {selectedEdge && <>
           <span className={styles.kind}>{selectedEdge.predicate.replaceAll('_', ' ')}</span>
           <h2>{byId.get(selectedEdge.source)?.label}</h2>
           <div className={styles.arrow}>↓ <span>{selectedEdge.predicate.replaceAll('_', ' ')}</span></div>
           <h2>{byId.get(selectedEdge.target)?.label}</h2>
           <GraphEdgeProvenance edge={selectedEdge} locale={locale} />
           <p className={styles.caveat}>{t.methodText}</p>
         </>}
         <div className={styles.actions}>
           <Link href={`/archive/${graphSourceSlug}?lang=${locale}`}>{t.archive}</Link>
           <Link href={`/ask?lang=${locale}&q=${encodeURIComponent(selQuery)}`}>{t.ask}</Link>
         </div>
         <InstitutionalSupportingPassages locale={locale} query={selQuery} />
       </div> : <div className={styles.empty}>
         <p>{t.empty}</p>
         <div className={styles.method}><strong>{t.method}</strong><p>{t.methodText}</p></div>
       </div>}
     </aside>
   </section>
   <section className={styles.legend}>
     <div>
       <span className="eyebrow">{t.relations}</span>
       <div className={styles.legendGrid}>
         {predicates.map(p =>
           <button key={p} onClick={() => setRelation(relation === p ? 'ALL' : p)} aria-pressed={relation === p}
             className={relation === p ? styles.legendActive : ''}><i />{p.replaceAll('_', ' ')}</button>)}
       </div>
     </div>
     <div className={styles.methodCard}><span className="eyebrow">{t.method}</span><p>{t.methodText}</p></div>
   </section>
 </div>;
}
