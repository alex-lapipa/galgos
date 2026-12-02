import type { MetadataRoute } from 'next';
import { listCorpus } from '@/lib/corpus';
import { archiveDocumentPath, localizedSearchPages, publicPages, siteUrl, sourceModificationDate } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.VERCEL_ENV === 'preview') return [];
  const documents = (await listCorpus()).filter(document => document.status !== 'methodology');
  return [
    ...publicPages.map(path => {
      const languages = localizedSearchPages(path);
      return { url: new URL(path, siteUrl).href, alternates: languages ? { languages } : undefined };
    }),
    ...documents.map(document => ({
      url: new URL(archiveDocumentPath(document.slug), siteUrl).href,
      lastModified: sourceModificationDate(document.frontmatter.updated_at),
    })),
  ];
}
