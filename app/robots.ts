import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

function robotsFor(environment?: string): MetadataRoute.Robots {
  if (environment === 'preview' || environment === 'development') {
    // Let crawlers see the preview robots meta directive if a preview URL becomes public.
    return { rules: { userAgent: '*', disallow: '/api/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

export default function robots(): MetadataRoute.Robots {
  return robotsFor(process.env.VERCEL_ENV);
}
