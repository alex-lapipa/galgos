import { redirect } from 'next/navigation';

export default async function GraphAlias({ searchParams }: {
  searchParams: Promise<{ edge?: string | string[]; node?: string | string[]; lang?: string | string[] }>;
}) {
  const { edge, node, lang } = await searchParams;
  const query = new URLSearchParams();
  if (typeof node === 'string') query.set('node', node);
  if (typeof edge === 'string') query.set('edge', edge);
  const suffix = query.toString();
  redirect(`/${lang === 'en' ? 'en' : 'es'}/graph${suffix ? `?${suffix}` : ''}`);
}
