import type { NextConfig } from 'next';
import { atlasArchiveRecords } from './lib/atlas-records';

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: '1mb' } },
  outputFileTracingIncludes: { '/*': ['./corpus/generated/corpus.json'] },
  poweredByHeader: false,
  async redirects() {
    return Object.values(atlasArchiveRecords).map(({ previousSlug, slug }) => ({
      source: `/archive/${previousSlug}`,
      destination: `/archive/${slug}`,
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
    ] }];
  },
};

export default nextConfig;
