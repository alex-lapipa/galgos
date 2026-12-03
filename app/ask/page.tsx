import type { Metadata } from 'next';
import { AskArchive } from '@/components/AskArchive';
import { findCorpusDocumentByKey, listCorpus } from '@/lib/corpus';

export const metadata: Metadata = {
  title: 'Pregunta al archivo',
  alternates: { canonical: '/ask' },
};

export default async function Ask({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; lang?: string | string[]; document?: string | string[] }>;
}) {
  const { q, lang, document } = await searchParams;
  const initialQuestion = typeof q === 'string' ? q.trim().slice(0, 1600) : '';
  const locale = lang === 'en' ? 'en' : 'es';
  const requestedScope = document !== undefined;
  const record = typeof document === 'string' && document.length <= 260
    ? findCorpusDocumentByKey(await listCorpus(), document)
    : undefined;
  const scope = record && record.status !== 'methodology'
    ? { key: record.documentId ?? record.path, title: record.title }
    : undefined;
  return <AskArchive key={`${locale}:${document ?? ''}:${initialQuestion}`} initialQuestion={initialQuestion}
    initialLocale={locale} scope={scope} missingScope={requestedScope && !scope} />;
}
