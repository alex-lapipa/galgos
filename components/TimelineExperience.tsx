'use client';

import Link from 'next/link';
import {useRef,useState} from 'react';
import {GalgoSilhouette} from '@/components/GalgoSilhouette';
import {EvidenceNeighborhood} from '@/components/EvidenceNeighborhood';
import {eras,timelineEvents,type ContinuityDimension,type EvidenceLevel,type TimelineEvent} from '@/lib/timeline-data';
import {spanishDates,spanishSummaries} from '@/lib/timeline-es';

const levels:EvidenceLevel[]=['confirmed','probable','plausible','disputed','traditional','unsupported','disproven'];
const dimensions:ContinuityDimension[]=['function','type','population','name','breed'];
const myths=new Set<EvidenceLevel>(['disputed','traditional','unsupported','disproven']);
const palette=['var(--galgo-red)','var(--galgo-orange)','var(--galgo-gold)','var(--galgo-cyan)','var(--galgo-blue)'];
const eraOffsets=eras.map((_,i)=>eras.slice(0,i).reduce((n,e)=>n+e.width,0));
const timelineWidth=eras.reduce((n,e)=>n+e.width,0);

const copy={
  en:{kicker:'Iberian sighthound research corpus',title:'El Galgo Español, plotted against what we actually know.',dek:'History is not a single line. Horizontal position shows where an event sits in the surviving record. Height shows how strongly the evidence supports it.',hint:'Drag, scroll or use the era rail. Hover for a quick read. Click any marker to open the evidence.',evidence:'Evidence',continuity:'Continuity',myths:'Myths & errors',all:'All evidence',source:'Source',archive:'Open archive',ask:'Ask the archive',close:'Close',entries:'events',read:'Read the evidence',function:'Function',type:'Type',population:'Population',name:'Name',breed:'Breed',confirmed:'Confirmed',probable:'Probable',plausible:'Plausible',disputed:'Disputed',traditional:'Traditional claim',unsupported:'Unsupported',disproven:'Disproven / misleading',language:'ES',edition:'Spanish edition'},
  es:{kicker:'Corpus de investigación del lebrel ibérico',title:'El Galgo Español, trazado contra lo que realmente sabemos.',dek:'La historia no es una sola línea. La posición horizontal sitúa cada hecho dentro del registro conservado. La altura indica la solidez de la evidencia que lo respalda.',hint:'Arrastra, desplázate o usa el selector de épocas. Pasa el cursor para una lectura rápida. Haz clic en cualquier marcador para abrir la evidencia.',evidence:'Evidencia',continuity:'Continuidad',myths:'Mitos y errores',all:'Toda la evidencia',source:'Fuente',archive:'Abrir archivo',ask:'Preguntar al archivo',close:'Cerrar',entries:'hitos',read:'Leer la evidencia',function:'Función',type:'Tipo',population:'Población',name:'Nombre',breed:'Raza formal',confirmed:'Confirmado',probable:'Probable',plausible:'Plausible',disputed:'Disputado',traditional:'Afirmación tradicional',unsupported:'No respaldado',disproven:'Refutado / engañoso',language:'EN',edition:'English edition'}
} as const;

const eraEs=['Prehistoria profunda','Europa de la Edad del Hierro','Grecia y Roma','Hispania visigoda','Al-Ándalus','Iberia medieval','Iberia moderna temprana','De los Borbones a la Restauración','El siglo del canódromo','Ley, genoma y rescate'];
const eraPeriodsEs=['antes de 3000 a. C.','1000–100 a. C.','400 a. C.–400 d. C.','400–711','711–1492','1000–1500','1450–1700','1700–1900','1900–2000','2000–2026'];

function levelLabel(locale:'en'|'es',level:EvidenceLevel){return copy[locale][level]}
function eventText(event:TimelineEvent,locale:'en'|'es'){
  if(locale==='en') return event;
  return {...event,date:spanishDates[event.date]??event.date,title:spanishTitles[event.id]??event.title,summary:spanishSummaries[event.id]??event.summary};
}

const spanishTitles:Record<string,string>={
 e001:'Erralla',e002:'El perro más antiguo confirmado por genoma',e003:'Enterrado, no comido',e004:'Veintiséis perros en las tumbas',e005:'Los lebreles gráciles entran en escena',e006:'El arte rupestre sahariano como prueba',e007:'Un lebrel tipo galgo en la prehistoria ibérica',e008:'Comienza la selección',e009:'“Los celtas trajeron el galgo”',e010:'Jenofonte no conoce la carrera a vista',e011:'El Vertraha, más veloz que el pensamiento',e012:'El vertragus recibe su nombre',e013:'Arriano, procónsul de la Bética',e014:'“Arriano vio por primera vez el vertragus en España”',e015:'Arriano escribe el gran libro sobre la caza a la carrera',e016:'Una madre ibérica',e017:'Sabuesos de sangre española',e018:'El galgo saltando en La Olmeda',e019:'Perros con nombre, liebres con nombre',e020:'“Los perros de los mosaicos son Galgos Españoles”',e021:'El “Codex Romanicus”',e022:'Canon 55 del Concilio de Agde',e023:'Isidoro: valentía o velocidad',e024:'“Isidoro explica la etimología de galgo”',e025:'Un código legal sin perro de caza',e026:'Un puente de silencio',e027:'El Libro del Halcón y del Perro',e028:'El capítulo que falta',e029:'El conocimiento cruza el Estrecho',e030:'“Los moros trajeron el Sloughi”',e031:'Una comparación genética Galgo–Sloughi',e032:'Lo que muestra el vocabulario',e033:'Llega la palabra',e034:'Urso, un galgo negro',e035:'El Cid no caza',e036:'“El Cid prefería el galgo”',e037:'Fuero de Coria',e038:'“El Fuero de Salamanca, siglo IX”',e039:'Lo que Salamanca sí dice',e040:'“Trescientos sueldos por matar un galgo”',e041:'De canibus',e042:'Romperle una pata, pagar como si lo mataras',e043:'El collar está en la ley',e044:'San Baudelio de Berlanga',e045:'La caza como virtud de la realeza',e046:'La palabra “galgo” en las Partidas',e047:'Juan Manuel escribe sobre halcones',e048:'Un tratado veterinario para otros perros',e049:'La Orden del Lebrel Blanco',e050:'Correr sin rango',e051:'“Arriano dijo que la carrera no conocía clases”',e052:'Los primeros perros europeos en América',e053:'Vega Real',e054:'¿Qué perros fueron los de la conquista?',e055:'Aperreamiento',e056:'Un libro entero sobre perros',e057:'Argote de Molina lo lleva a la imprenta',e058:'“…y galgo corredor”',e059:'Los nombres se separan',e060:'La tabla de perros de Buffon',e061:'“Buffon nombró un lévrier d’Espagne”',e062:'Abre la escuela veterinaria de Madrid',e063:'“A los galgos del Rey…”',e064:'“El galgo engendró al Greyhound inglés”',e065:'La Ley de Caza',e066:'Cuatro parejas de liebres',e067:'La primera exposición canina española',e068:'Las primeras sociedades galgueras',e069:'Un estándar, y una razón para fijarlo',e070:'Llega el óvalo',e071:'Ganado por un británico, con un perro británico',e072:'Canódromo Balear',e073:'Dos interrupciones',e074:'Federación Española de Galgos',e075:'Costa Rica, Biscacha, Clarín',e076:'La escala de la infusión',e077:'“Antonio Miján, gran criador de galgos de posguerra”',e078:'El señuelo mecánico se hace oficial',e079:'“Reconocido por la FCI en 1972”',e080:'Estándar n.º 285',e081:'Club Nacional del Galgo Español',e082:'“No quedan galgos españoles puros”',e083:'Anne Finch viaja a Mallorca',e084:'Los ahorcamientos',e085:'Palma cierra, SOS Galgos abre',e086:'El último óvalo',e087:'Reconocido fuera, apenas',e088:'Una red de rescate, no un rescate',e089:'Argentina prohíbe las carreras de perros',e090:'Yo Galgo',e091:'Los animales dejan de ser cosas',e092:'Ciento veintitrés genomas',e093:'“Un linaje celta aislado”',e094:'Ley 7/2023 y la enmienda',e095:'Dos realidades legales para el mismo animal',e096:'“Entre cincuenta y cien mil muertos al año”',e097:'Lo que realmente muestran los recuentos',e098:'Dónde estamos hoy'};

export function TimelineExperience({locale, selected: active, open, close}: {
 locale:'en'|'es'; selected: TimelineEvent | null; open(event: TimelineEvent): void; close(): void;
}){
 const t=copy[locale]; const scroller=useRef<HTMLDivElement>(null);
 const [activeLevels,setActiveLevels]=useState(new Set(levels)); const [activeDims,setActiveDims]=useState(new Set<ContinuityDimension>()); const [mythMode,setMythMode]=useState(false);
 const offsets=eraOffsets; const total=timelineWidth;
 const visible=(e:TimelineEvent)=>activeLevels.has(e.evidence)&&(!activeDims.size||e.dimensions.some(d=>activeDims.has(d)));
 const filteredCount=timelineEvents.filter(visible).length;
 const toggleLevel=(level:EvidenceLevel)=>{const next=new Set(activeLevels);next.has(level)?next.delete(level):next.add(level);if(!next.size)levels.forEach(x=>next.add(x));setActiveLevels(next);setMythMode(false)};
 const toggleDim=(dim:ContinuityDimension)=>{const next=new Set(activeDims);next.has(dim)?next.delete(dim):next.add(dim);setActiveDims(next)};
 const toggleMyths=()=>{const next=!mythMode;setMythMode(next);setActiveLevels(new Set(next?levels.filter(l=>myths.has(l)):levels))};
 const jump=(i:number)=>scroller.current?.scrollTo({left:Math.max(0,offsets[i]-20),behavior:'smooth'});
 const onScroll=()=>{const el=scroller.current;if(!el)return;el.style.setProperty('--runner-x',`${el.scrollLeft+Math.max(90,el.clientWidth*.16)}px`)};
 return <main lang={locale} className="timeline-page">
   <section className="timeline-hero">
    <div className="timeline-hero-copy"><span className="eyebrow">{t.kicker}</span><h1>{t.title}</h1><p>{t.dek}</p><div className="hero-actions"><a href="#timeline" className="glass-button">{t.read} ↓</a><Link href={`/${locale==='en'?'es':'en'}/timeline${active ? `?event=${active.id}` : ''}`} className="glass-button ghost">{t.language} · {t.edition}</Link></div></div>
    <div className="timeline-hero-dog"><div className="spectrum-orbit"/><GalgoSilhouette className="timeline-galgo"/></div>
    <div className="hero-stats"><span><b>{timelineEvents.length}</b>{t.entries}</span><span><b>10</b>{locale==='es'?'épocas':'eras'}</span><span><b>7</b>{locale==='es'?'niveles de evidencia':'evidence levels'}</span><span><b>5</b>{locale==='es'?'dimensiones de continuidad':'continuity dimensions'}</span></div>
   </section>
   <section className="timeline-controls glass-panel" id="timeline">
    <div><span className="control-label">{t.evidence}</span><div className="chip-row">{levels.map(l=><button key={l} onClick={()=>toggleLevel(l)} className={`filter-chip ev-${l} ${activeLevels.has(l)?'on':''}`}><i/>{levelLabel(locale,l)}</button>)}</div></div>
    <div><span className="control-label">{t.continuity}</span><div className="chip-row">{dimensions.map((d,i)=><button key={d} onClick={()=>toggleDim(d)} className={`filter-chip continuity-chip ${activeDims.has(d)?'on':''}`} style={{'--chip-color':palette[i]} as React.CSSProperties}><i/>{t[d]}</button>)}</div></div>
    <div className="view-actions"><button onClick={toggleMyths} className={`filter-chip myth-chip ${mythMode?'on':''}`}>✦ {t.myths}</button><span className="result-count">{filteredCount} / {timelineEvents.length}</span></div>
   </section>
   <div className="era-rail">{eras.map((e,i)=><button key={e.id} onClick={()=>jump(i)}><span>{e.n}</span>{locale==='es'?eraEs[i]:e.title}</button>)}</div>
   <section className="timeline-shell">
    <aside className="evidence-axis"><div className="axis-head">{t.evidence}</div>{levels.map(l=><div key={l} className={`axis-row ev-${l}`}><i/><span>{levelLabel(locale,l)}</span></div>)}</aside>
    <div className="timeline-scroller" ref={scroller} onScroll={onScroll}>
      <div className="timeline-canvas" style={{width:total}}>
       <div className="runner" aria-hidden="true"><GalgoSilhouette/></div>
       {eras.map((e,i)=><div key={e.id} className={`era-band era-${i+1}`} style={{left:offsets[i],width:e.width}}><div className="era-card glass-panel"><span>{e.n}</span><strong>{locale==='es'?eraEs[i]:e.title}</strong><small>{locale==='es'?eraPeriodsEs[i]:e.period}</small></div></div>)}
       {levels.map((l,i)=><div key={l} className="lane-rule" style={{top:118+i*76}}/>)}
       {timelineEvents.map((raw,idx)=>{const e=eventText(raw,locale);const x=offsets[raw.era-1]+raw.position*eras[raw.era-1].width;const y=118+levels.indexOf(raw.evidence)*76+38;const show=visible(raw);return <button key={raw.id} onClick={()=>open(raw)} className={`timeline-node ev-${raw.evidence} ${show?'':'hidden'} ${raw.tag?'key':''}`} style={{left:x,top:y,'--delay':`${(idx%12)*18}ms`} as React.CSSProperties} aria-label={`${e.date}: ${e.title}`}><i/><span className="node-tip glass-panel"><small>{e.date} · {levelLabel(locale,raw.evidence)}</small><b>{e.title}</b><em>{locale==='es'?'Abrir evidencia':'Open evidence'} →</em></span>{raw.tag&&<span className="node-label">{e.tag||e.title}</span>}</button>})}
      </div>
    </div>
   </section>
   <div className="timeline-hint">{t.hint}</div>
   <section className="continuity-story"><div className="story-head"><span className="eyebrow">{locale==='es'?'Cinco continuidades, no una':'Five continuities, not one'}</span><h2>{locale==='es'?'Una forma parecida no demuestra un mismo linaje.':'A similar shape does not prove the same lineage.'}</h2></div><div className="continuity-grid">{dimensions.map((d,i)=><article key={d} style={{'--story-color':palette[i]} as React.CSSProperties}><span>0{i+1}</span><h3>{t[d]}</h3><p>{continuityCopy[locale][d]}</p></article>)}</div></section>
   {active&&<EventDrawer event={eventText(active,locale)} raw={active} locale={locale} onClose={close}/>}
 </main>
}

const continuityCopy={en:{function:'A long-legged dog pursuing game by sight. The strongest continuity and the easiest to demonstrate.',type:'A recognisable body plan: long limbs, deep chest and light frame. Similarity is evidence of type, not genealogy.',population:'A breeding population linking one period to another. This requires genetic or documentary evidence, not resemblance.',name:'A word or cognate that survives. Names can outlive the animals they once described.',breed:'A formal standard, registry and studbook. This is a modern institutional category and cannot be projected backwards.'},es:{function:'Un perro de patas largas que persigue la pieza con la vista. Es la continuidad más sólida y fácil de demostrar.',type:'Un plan corporal reconocible: patas largas, pecho profundo y estructura ligera. La semejanza demuestra tipo, no genealogía.',population:'Una población reproductiva que conecta un periodo con otro. Exige evidencia genética o documental, no parecido.',name:'Una palabra o cognado que sobrevive. Los nombres pueden durar más que los animales que describían.',breed:'Un estándar formal, registro y libro genealógico. Es una categoría institucional moderna que no puede proyectarse hacia atrás.'}} as const;

function EventDrawer({event,raw,locale,onClose}:{event:TimelineEvent;raw:TimelineEvent;locale:'en'|'es';onClose:()=>void}){const t=copy[locale];return <><button className="drawer-scrim" onClick={onClose} aria-label={t.close}/><aside className="event-drawer glass-panel"><button className="drawer-close" onClick={onClose}>×</button><span className={`evidence-badge ev-${raw.evidence}`}><i/>{levelLabel(locale,raw.evidence)}</span><div className="drawer-era">{locale==='es'?eraEs[raw.era-1]:eras[raw.era-1].title}</div><div className="drawer-date">{event.date}</div><h2>{event.title}</h2><p>{event.summary}</p>{raw.dimensions.length>0&&<div className="drawer-dims">{raw.dimensions.map((d)=><span key={d} style={{'--dim-color':palette[dimensions.indexOf(d)]} as React.CSSProperties}>{t[d]}</span>)}</div>}<div className="drawer-source"><span>{t.source}</span><p>{raw.source}</p></div><EvidenceNeighborhood event={raw} locale={locale}/><div className="drawer-actions"><Link href="/archive" className="glass-button">{t.archive}</Link><Link href={`/ask?q=${encodeURIComponent(raw.title)}`} className="glass-button ghost">{t.ask}</Link></div>{locale==='es'&&<small className="translation-note">La clasificación, fecha, fuente y contenido factual proceden del mismo registro de evidencia que la edición inglesa.</small>}</aside></>}
