import type { MetadataRoute } from 'next';
import { listCorpus } from '@/lib/corpus';
import { publicPages, siteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.VERCEL_ENV === 'preview') return [];
  const documents = (await listCorpus()).filter(document => document.status !== 'methodology');
  return [
    ...publicPages.map(path => ({ url: new URL(path, siteUrl).href })),
    ...documents.map(document => ({ url: `${siteUrl}/archive/${encodeURIComponent(document.slug)}` })),
  ];
}
