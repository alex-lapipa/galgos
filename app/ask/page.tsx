import type { Metadata } from 'next';
import { AskArchive } from '@/components/AskArchive';

export const metadata: Metadata = {
  title: 'Pregunta al archivo',
  alternates: { canonical: '/ask' },
};

export default async function Ask({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; lang?: string | string[] }>;
}) {
  const { q, lang } = await searchParams;
  return <AskArchive initialQuestion={typeof q === 'string' ? q.trim().slice(0, 1600) : ''} initialLocale={lang === 'en' ? 'en' : 'es'} />;
}
