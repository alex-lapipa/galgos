import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArchiveDocumentMetadata } from '@/components/ArchiveDocumentMetadata';
import { CorpusMarkdown } from '@/components/CorpusMarkdown';
import { archiveLink, archivePeriod, scopedAskLink, type ArchiveLocale } from '@/lib/archive-filters';
import { getCorpusDocument, listCorpus, type CorpusDoc } from '@/lib/corpus';
import { archiveDocumentPath, pageMetadata, siteName } from '@/lib/site';
import { sourcePassage } from '@/lib/source-passages';
import styles from './ArchiveDocument.module.css';

type Props = {
  params: Promise<{ document: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const copy = {
  es: { library: 'Biblioteca', record: 'Lectura', methodology: 'Metodología', legacy: 'Legado', related: 'Lecturas relacionadas', keep: 'Sigue explorando', topics: 'Temas', ask: 'Preguntar sobre esta lectura', timeline: 'Ver en la historia', passage: 'Pasaje citado', lines: 'Líneas del cuerpo del documento', jump: 'Leer el documento completo', view: 'Leer' },
  en: { library: 'Library', record: 'Reading', methodology: 'Methodology', legacy: 'Legacy', related: 'Related readings', keep: 'Keep exploring', topics: 'Topics', ask: 'Ask about this reading', timeline: 'Explore the timeline', passage: 'Cited passage', lines: 'Lines in the document body', jump: 'Read the complete document', view: 'Read' },
} as const;

function string(value: string | string[] | undefined) {
  return typeof value === 'string' ? value : undefined;
}

function tags(value: unknown) {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : typeof value === 'string' && value ? [value] : [];
}

function relatedScore(a: CorpusDoc, b: CorpusDoc) {
  const weights = { topics: 5, entities: 4, people: 3, geographies: 2 };
  return Object.entries(weights).reduce((score, [key, weight]) => {
    const terms = new Set(tags(b.frontmatter[key]).map(term => term.toLowerCase()));
    return score + tags(a.frontmatter[key]).filter(term => terms.has(term.toLowerCase())).length * weight;
  }, 0);
}

export async function generateStaticParams() {
  return (await listCorpus()).map(doc => ({ document: doc.slug }));
}

export async function generateMetadata({ params, searchParams }: Props) {
  const [{ document }, { lang }] = await Promise.all([params, searchParams]);
  const record = await getCorpusDocument(document);
  if (!record) notFound();
  const description = lang === 'en'
    ? `Read “${record.title}” in the ${siteName} archive.`
    : `Consulta «${record.title}» en la biblioteca de ${siteName}.`;
  return {
    ...pageMetadata(record.title, description, archiveDocumentPath(record.slug)),
    ...(record.status === 'methodology' ? { robots: { index: false, follow: process.env.VERCEL_ENV !== 'preview' } } : {}),
  };
}

export default async function DocumentPage({ params, searchParams }: Props) {
  const [{ document }, queryParams, docs] = await Promise.all([params, searchParams, listCorpus()]);
  const record = docs.find(doc => doc.slug === document);
  if (!record) notFound();
  const locale: ArchiveLocale = queryParams.lang === 'en' ? 'en' : 'es';
  const t = copy[locale];
  const query = string(queryParams.q)?.slice(0, 1200) ?? '';
  const period = archivePeriod(string(queryParams.period));
  const firstLine = Number(string(queryParams.from));
  const lastLine = Number(string(queryParams.to));
  const passage = sourcePassage(record.body, firstLine, lastLine);
  const related = docs.filter(doc => doc.status !== 'methodology' && doc.path !== record.path)
    .map(doc => ({ doc, score: relatedScore(record, doc) }))
    .filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  const topics = [...new Set([...tags(record.frontmatter.topics), ...tags(record.frontmatter.geographies)])].slice(0, 12);
  const date = [record.frontmatter.period_start, record.frontmatter.period_end].filter(Boolean).join(' — ');
  const documentLanguage = typeof record.frontmatter.language === 'string' ? record.frontmatter.language : undefined;
  const byFilename = new Map(docs.map(doc => [doc.path.replace(/^zip:/, ''), doc.slug]));
  const resolveRecord = (href: string) => {
    const slug = byFilename.get(href.replace(/^\.\//, ''));
    return slug ? archiveLink(`/archive/${encodeURIComponent(slug)}`, locale) : undefined;
  };

  return <main className={styles.page} lang={locale}>
    {record.status !== 'methodology' && <ArchiveDocumentMetadata document={record} />}
    <Link className={styles.back} href={archiveLink('/archive', locale, query, period)}>← {t.library}</Link>
    <section className={styles.hero}>
      <div className={styles.identity}>
        <span>{record.status === 'methodology' ? t.methodology : record.status === 'legacy' ? t.legacy : t.record}</span>
        {Boolean(record.frontmatter.evidence_level) && <span>{String(record.frontmatter.evidence_level).replaceAll('_', ' ')}</span>}
      </div>
      <h1 lang={documentLanguage}>{record.title}</h1>
      {date && <p>{date}</p>}
    </section>
    {passage !== null && <section id="passage" className={styles.passage} tabIndex={-1} aria-labelledby="passage-title">
      <h2 id="passage-title">{t.passage}</h2>
      <p>{t.lines} {firstLine}–{lastLine}</p>
      <pre lang={documentLanguage}>{passage}</pre>
      <a href="#reading">{t.jump} ↓</a>
    </section>}
    <div className={styles.layout}>
      <article id="reading" className={styles.body} lang={documentLanguage}>
        <CorpusMarkdown body={record.body} resolveRecord={resolveRecord} />
      </article>
      <aside className={styles.aside}>
        <div className={styles.panel}><span className="eyebrow">{t.keep}</span><div className={styles.actions}>
          {record.status !== 'methodology' && <Link prefetch={false} href={scopedAskLink(record.documentId ?? record.path, locale)}>{t.ask} →</Link>}
          <Link href={`/${locale}/timeline`}>{t.timeline} →</Link>
        </div></div>
        {!!topics.length && <div className={styles.panel}><span className="eyebrow">{t.topics}</span>
          <div className={styles.tags}>{topics.map(topic => <span key={topic}>{topic}</span>)}</div>
        </div>}
      </aside>
    </div>
    {!!related.length && <section className={styles.related}>
      <h2>{t.related}</h2>
      <div className={styles.relatedGrid}>{related.map(({ doc }) => (
        <Link className={styles.relatedCard} href={archiveLink(`/archive/${encodeURIComponent(doc.slug)}`, locale, query, period)} key={doc.path}>
          <h3>{doc.title}</h3><p>{t.view} →</p>
        </Link>
      ))}</div>
    </section>}
  </main>;
}
