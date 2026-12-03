'use client';

import { recordResearchEvent } from './SitePrivacy';
import { siteName } from '@/lib/site';
import { archiveLink } from '@/lib/archive-filters';
import { citationHref } from '@/lib/citation-links';
import type { CitationDestination } from '@/lib/source-passages';
import Link from 'next/link';
import {FormEvent,useEffect,useMemo,useState} from 'react';
import styles from './AskArchive.module.css';

type Locale='en'|'es';
type Citation={destination:CitationDestination;id:number;title:string;path:string;slug:string|null;heading:string;lines:[number,number];score:number;corpusStatus:string;sourceRole:string;evidenceLevel:string;reviewStatus:string|null;sourceQuality:string|null;documentType:string|null;excerpt:string;used:boolean};
type GraphEdge={source:string;edge_type:string;target:string;repository_path:string|null;provenance:unknown;confidence:number|string};
type Compliance={paragraphs:number;citedParagraphs:number;coverage:number;status:'complete'|'partial'|'none';uncitedParagraphIndexes:number[]};
type Result={answer:string;citations:Citation[];graph:GraphEdge[];retrieved:number;usedCitationIds:number[];citationCompliance?:Compliance;matchedGraphLabels:string[];models?:{embedding:string;generation:string}};

const prompts={en:['What is the earliest secure evidence for galgo-type dogs in Iberia?','What does the archive actually establish about Roman-era continuity?','How did the social role of the galgo change from medieval law to modern coursing?','What does Yo Galgo document, and what impact can be supported without overstating causality?','What are the documented institutional relationships around Ley 7/2023?','What do competing abandonment estimates measure, and why are they not directly comparable?'],es:['¿Cuál es la evidencia segura más antigua de perros tipo galgo en Iberia?','¿Qué establece realmente el archivo sobre la continuidad desde época romana?','¿Cómo cambió el papel social del galgo desde el derecho medieval hasta la competición moderna?','¿Qué documenta Yo Galgo y qué impacto puede sostenerse sin exagerar la causalidad?','¿Cuáles son las relaciones institucionales documentadas en torno a la Ley 7/2023?','¿Qué miden las distintas estimaciones de abandono y por qué no son directamente comparables?']} as const;
const copy={
 en:{kicker:'Research cockpit · retrieval + provenance',title:'Ask what the archive can actually prove.',dek:'A citation-first research interface across the Galgo Español corpus. Answers stay inside retrieved evidence, surface disagreement and uncertainty, and connect directly back to sources, timeline and institutional graph.',placeholder:'Ask a historical, cultural, legal or institutional question…',ask:'Ask archive',asking:'Reading the archive…',suggested:'Research starting points',sources:'Evidence used',allSources:'Retrieved evidence',graph:'Explicit graph context',graphEmpty:'No explicit institutional graph entity was named in this question.',method:'Evidence discipline',methodText:'Retrieval similarity is not proof. The answer may synthesize retrieved passages, but it cannot upgrade uncertainty, infer ancestry from resemblance, or turn institutional opposition into causal claims.',noAnswer:'Ask a question or choose a research starting point.',error:'The archive could not complete this retrieval. Please try again.',archive:'Open full record',timeline:'Explore timeline',institutional:'Open institutional graph',library:'Browse archive',continue:'Continue research',retrieved:'passages retrieved',cited:'sources cited',language:'ES',technical:'Retrieval metadata',canonical:'canonical',legacy:'legacy',methodology:'methodology',coverage:'Citation coverage',complete:'all answer paragraphs cited',partial:'some answer paragraphs lack citations',none:'answer has no citation markers',sourceRole:'Source role',close:'Close source'},
 es:{kicker:'Mesa de investigación · recuperación + procedencia',title:'Pregunta lo que el archivo realmente puede demostrar.',dek:'Una interfaz de investigación basada en citas para todo el corpus del Galgo Español. Las respuestas permanecen dentro de la evidencia recuperada, muestran desacuerdos e incertidumbre y enlazan directamente con fuentes, cronología y grafo institucional.',placeholder:'Pregunta sobre historia, cultura, derecho o instituciones…',ask:'Preguntar al archivo',asking:'Leyendo el archivo…',suggested:'Puntos de partida',sources:'Evidencia utilizada',allSources:'Evidencia recuperada',graph:'Contexto explícito del grafo',graphEmpty:'La pregunta no menciona ninguna entidad institucional explícita del grafo.',method:'Disciplina de evidencia',methodText:'La similitud de recuperación no es prueba. La respuesta puede sintetizar pasajes recuperados, pero no puede elevar la incertidumbre, inferir ascendencia por parecido ni convertir oposición institucional en causalidad.',noAnswer:'Formula una pregunta o elige un punto de partida.',error:'El archivo no pudo completar esta recuperación. Inténtalo de nuevo.',archive:'Abrir registro completo',timeline:'Explorar cronología',institutional:'Abrir grafo institucional',library:'Ver archivo',continue:'Continuar investigación',retrieved:'pasajes recuperados',cited:'fuentes citadas',language:'EN',technical:'Metadatos de recuperación',canonical:'canónico',legacy:'legado',methodology:'metodología',coverage:'Cobertura de citas',complete:'todos los párrafos de la respuesta están citados',partial:'algunos párrafos no tienen cita',none:'la respuesta no contiene marcadores de cita',sourceRole:'Función de la fuente',close:'Cerrar fuente'}
} as const;

function AnswerText({text,onCitation}:{text:string;onCitation:(id:number)=>void}){const paragraphs=text.split(/\n\s*\n/).filter(Boolean);return <>{paragraphs.map((paragraph,i)=><p key={i}>{paragraph.split(/(\[\d+\])/g).filter(Boolean).map((part,j)=>{const m=part.match(/^\[(\d+)\]$/);return m?<button type="button" key={j} className={styles.cite} onClick={()=>onCitation(Number(m[1]))} aria-label={`Open source ${m[1]}`}>{part}</button>:part})}</p>)}</>}
function statusLabel(value:string,locale:Locale){return value.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())+(locale==='es'&&value==='unverified'?' · no verificado':'')}
function corpusLabel(c:Citation,t:{canonical:string;legacy:string;methodology:string}){return c.corpusStatus==='canonical'?t.canonical:c.corpusStatus==='legacy'?t.legacy:t.methodology}

async function askArchive(question: string, locale: Locale, document: string | undefined, signal: AbortSignal): Promise<Result> {
 const response = await fetch('/api/ask', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ question, locale, document }),
  signal,
 });
 if (!response.ok) throw new Error('Archive request failed');
 return response.json() as Promise<Result>;
}

export function AskArchive({ initialQuestion, initialLocale, scope, missingScope }: {
 initialQuestion: string;
 initialLocale: Locale;
 scope?: { key: string; title: string };
 missingScope: boolean;
}) {
 const [locale,setLocale]=useState(initialLocale);
 const [question,setQuestion]=useState(initialQuestion);
 const [request,setRequest]=useState<{question:string;locale:Locale}|null>(() =>
  !missingScope && initialQuestion.length >= 3 ? { question:initialQuestion, locale:initialLocale } : null,
 );
 const [answer,setAnswer]=useState<{request:NonNullable<typeof request>; result?:Result; error?:true}>();
 const [selectedCitation,setSelectedCitation]=useState<Citation|null>(null);
 const result = answer?.request === request ? answer.result ?? null : null;
 const loading = request !== null && answer?.request !== request;
 const error = answer?.request === request && answer.error;
 const t=copy[locale];

 useEffect(() => {
  if (!request) return;
  const controller = new AbortController();
  askArchive(request.question, request.locale, scope?.key, controller.signal).then(result => {
   if (controller.signal.aborted) return;
   setAnswer({ request, result });
   recordResearchEvent('ask_complete', 'ok');
   const url = new URL(window.location.href);
   url.searchParams.set('q', request.question);
   url.searchParams.set('lang', request.locale);
   window.history.replaceState({}, '', url);
  }).catch(() => {
   if (!controller.signal.aborted) {
    setAnswer({ request, error: true });
    recordResearchEvent('ask_complete', 'error');
   }
  });
  return () => controller.abort();
 }, [request,scope?.key]);
 useEffect(()=>{if(!selectedCitation)return;const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setSelectedCitation(null)};document.addEventListener('keydown',onKey);return()=>document.removeEventListener('keydown',onKey)},[selectedCitation]);

 function run(value: string, language = locale) {
  const clean = value.trim();
  if (clean.length < 3 || missingScope) return;
  setSelectedCitation(null);
  setRequest({ question: clean, locale: language });
 }

 function submit(event: FormEvent) { event.preventDefault(); run(question); }
 function switchLocale() {
  const next = locale === 'en' ? 'es' : 'en';
  setLocale(next);
  if (request) run(request.question, next);
  else {
   const url = new URL(window.location.href);
   url.searchParams.set('lang', next);
   window.history.replaceState(null, '', url);
  }
 }
 const selectedHref = selectedCitation ? citationHref(selectedCitation.destination, locale) : null;
 const scopeLabel = locale === 'es' ? 'Solo en esta lectura' : 'This reading only';
 const catalogueLabel = locale === 'es' ? 'Volver a la biblioteca' : 'Back to the library';
 const broaderLabel = locale === 'es' ? 'Preguntar a todo el corpus' : 'Ask the full corpus';
 const scopedCaption = locale === 'es' ? 'Formula una pregunta sobre la lectura seleccionada.' : 'Enter a question about the selected reading.';
 const missingScopeLabel = locale === 'es' ? 'Esta lectura no está disponible.' : 'This reading is unavailable.';
 const ordered=useMemo(()=>result?.citations.slice().sort((a,b)=>Number(b.used)-Number(a.used)||a.id-b.id)??[],[result]);const used=result?.citations.filter(c=>c.used).length??0;const compliance=result?.citationCompliance;const openCitation=(id:number)=>{const citation=result?.citations.find(c=>c.id===id);if(citation){setSelectedCitation(citation);recordResearchEvent('citation_open')}};
 return <main lang={locale} className={styles.page}>
  <section className={styles.hero}><div><span className="eyebrow">{t.kicker}</span><h1>{t.title}</h1><p>{scope ? scopedCaption : t.dek}</p></div><button className={styles.language} onClick={switchLocale}>{t.language}</button></section>
  {scope && <p className={styles.documentScope}><strong>{scopeLabel}</strong> · {scope.title} <Link href={`/ask?lang=${locale}`}>{broaderLabel} →</Link></p>}
  {missingScope && <p className={styles.error} role="alert">{missingScopeLabel} <Link href={archiveLink('/archive', locale)}>{catalogueLabel} →</Link></p>}
  {!missingScope && <section className={`${styles.queryPanel} glass-panel`}><form onSubmit={submit} className={styles.form}><textarea aria-label={t.placeholder} value={question} onChange={e=>setQuestion(e.target.value)} placeholder={t.placeholder} rows={3} maxLength={1600}/><button disabled={loading||question.trim().length<3}>{loading?t.asking:t.ask}</button></form><div className={styles.discipline}><span>{t.method}</span><p>{t.methodText}</p></div></section>}
  {!scope&&!missingScope&&!result&&!loading&&!error&&<section className={styles.starters}><span className="eyebrow">{t.suggested}</span><div>{prompts[locale].map((p,i)=><button key={p} onClick={()=>{setQuestion(p);void run(p)}}><b>{String(i+1).padStart(2,'0')}</b><span>{p}</span><i>↗</i></button>)}</div></section>}
  {loading&&<section className={styles.loading} role="status"><div className={styles.pulse}/><span>{t.asking}</span><small>{locale==='es'?'Buscando entre las fuentes…':'Searching the sources…'}</small></section>}{error&&<section className={styles.error} role="alert">{t.error}</section>}
  {result&&<section className={styles.workspace}>
   <article className={styles.answer}><div className={styles.answerHead}><span className="eyebrow">{siteName}</span><div><span>{result.retrieved} {t.retrieved}</span><span>{used} {t.cited}</span>{compliance&&<span className={`${styles.coverage} ${styles[compliance.status]}`}>{Math.round(compliance.coverage*100)}% {t.coverage.toLowerCase()}</span>}</div></div><h2>{request?.question}</h2>{compliance&&<div className={`${styles.compliance} ${styles[compliance.status]}`}><strong>{t.coverage}: {Math.round(compliance.coverage*100)}%</strong><span>{t[compliance.status]}</span><small>{locale==='es'?'La cobertura verifica marcadores de cita por párrafo; no demuestra que una fuente sostenga correctamente cada frase.':'Coverage verifies paragraph citation markers; it does not prove that a cited source correctly supports every sentence.'}</small></div>}<div className={styles.prose}><AnswerText text={result.answer} onCitation={openCitation}/></div><div className={styles.continue}><span>{t.continue}</span><div><Link href={locale==='es'?'/es/timeline':'/en/timeline'}>{t.timeline} ↗</Link><Link href={archiveLink('/archive', locale)}>{t.library} ↗</Link></div></div></article>
   <aside className={styles.evidenceRail}><div className={styles.railHead}><span className="eyebrow">{used?t.sources:t.allSources}</span><strong>{ordered.length}</strong></div><div className={styles.cards}>{ordered.map(c=><article id={`source-${c.id}`} key={`${c.id}-${c.path}`} className={`${styles.sourceCard} ${c.used?styles.used:''}`}><div className={styles.sourceTop}><b>[{c.id}]</b><div>{c.used&&<span className={styles.usedTag}>{locale==='es'?'citada':'cited'}</span>}<span className={styles.corpus}>{corpusLabel(c,t)}</span></div></div><h3>{c.title}</h3><p className={styles.heading}>{c.heading||'—'}</p><div className={styles.meta}><span>{statusLabel(c.evidenceLevel,locale)}</span></div><p className={styles.excerpt}>{c.excerpt}</p><button className={styles.inspect} onClick={()=>setSelectedCitation(c)}>{locale==='es'?'Inspeccionar fuente':'Inspect source'} ↗</button></article>)}</div></aside>
  </section>}
  {result&&<section className={styles.lower}><div className={`${styles.graphPanel} glass-panel`}><div className={styles.panelTitle}><span className="eyebrow">{locale==='es'?'Relaciones documentadas':'Documented relationships'}</span><strong>{result.graph.length}</strong></div>{result.graph.length?<div className={styles.graphList}>{result.graph.slice(0,6).map((g,i)=><div key={`${g.source}-${g.edge_type}-${g.target}-${i}`}><span>{g.source}</span><b>{g.edge_type.replaceAll('_',' ')}</b><span>{g.target}</span></div>)}</div>:<p>{locale==='es'?'No hay relaciones institucionales relevantes para esta pregunta.':'No relevant institutional relationships for this question.'}</p>}</div></section>}
  {selectedCitation&&<div className={styles.sheetBackdrop} onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedCitation(null)}}><aside className={styles.sourceSheet} role="dialog" aria-modal="true" aria-labelledby="source-sheet-title"><div className={styles.sheetHandle}/><div className={styles.sheetHead}><div><span>[{selectedCitation.id}] · {selectedCitation.sourceRole.replaceAll('_',' ')}</span><h2 id="source-sheet-title">{selectedCitation.title}</h2></div><button onClick={()=>setSelectedCitation(null)} aria-label={t.close}>×</button></div><p className={styles.sheetHeading}>{selectedCitation.heading||'—'} {selectedCitation.destination?.first && <small>{locale === 'es' ? 'Líneas' : 'Lines'} {selectedCitation.destination.first}–{selectedCitation.destination.last}</small>}</p><div className={styles.sheetMeta}><span>{statusLabel(selectedCitation.evidenceLevel,locale)}</span></div><blockquote>{selectedCitation.excerpt}</blockquote><div className={styles.sheetActions}>{selectedHref && <Link href={selectedHref}>{selectedCitation.destination?.first ? (locale === 'es' ? 'Abrir pasaje citado' : 'Open cited passage') : t.archive} ↗</Link>}<button onClick={()=>setSelectedCitation(null)}>{t.close}</button></div></aside></div>}
 </main>
}
