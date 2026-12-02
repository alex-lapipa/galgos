import type { CorpusDoc } from '@/lib/corpus';
import { archiveDocumentPath, siteName, siteUrl, sourceModificationDate } from '@/lib/site';

export function ArchiveDocumentMetadata({ document }: { document: CorpusDoc }) {
  const url = new URL(archiveDocumentPath(document.slug), siteUrl).href;
  const language = document.frontmatter.language;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DigitalDocument',
        '@id': `${url}#document`,
        url,
        name: document.title,
        inLanguage: typeof language === 'string' && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(language)
          ? language
          : undefined,
        dateModified: sourceModificationDate(document.frontmatter.updated_at),
        isPartOf: { '@type': 'WebSite', url: siteUrl, name: siteName },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: 'Biblioteca', item: `${siteUrl}/archive` },
          { '@type': 'ListItem', position: 3, name: document.title, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll('<', '\\u003c') }} />;
}
