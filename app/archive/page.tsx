import { pageMetadata } from '@/lib/site';
import { listCorpus } from '@/lib/corpus';
import { ArchiveLibrary, type ArchiveRecord } from '@/components/ArchiveLibrary';

type Props = { searchParams: Promise<{ lang?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  const { lang } = await searchParams;
  return lang === 'en'
    ? pageMetadata('Spanish Galgo Library', 'Browse historical documents and research sources about the Spanish Galgo.', '/archive')
    : pageMetadata('Biblioteca del Galgo Español', 'Consulta documentos históricos y fuentes de investigación sobre el Galgo Español.', '/archive');
}

function str(value: unknown) {
  return value == null ? undefined : String(value);
}

function arr(value: unknown) {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : value ? [String(value)] : [];
}

export default async function Archive({ searchParams }: Props) {
  // Read the URL during server rendering so shareable filter pages include the list before hydration.
  const [docs] = await Promise.all([listCorpus(), searchParams]);
  const records: ArchiveRecord[] = docs.filter(doc => doc.status !== 'methodology').map(doc => ({
    path: doc.path, slug: doc.slug, title: doc.title, documentId: doc.documentId, status: doc.status,
    evidenceLevel: str(doc.frontmatter.evidence_level), periodStart: str(doc.frontmatter.period_start), periodEnd: str(doc.frontmatter.period_end),
    language: str(doc.frontmatter.language), topics: arr(doc.frontmatter.topics),
    geographies: arr(doc.frontmatter.geographies), entities: arr(doc.frontmatter.entities),
    people: arr(doc.frontmatter.people), dogTypes: arr(doc.frontmatter.dog_types),
  }));
  return <ArchiveLibrary records={records} />;
}
