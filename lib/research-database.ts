import { neon } from '@neondatabase/serverless';
import { approvedPreviewUrl } from './neon-target';

export function researchDatabase(signal?: AbortSignal) {
  const connection = process.env.DATABASE_URL;
  if (!connection) throw new Error('Research database is unavailable');
  const verified = process.env.VERCEL_ENV === 'production' ? connection
    : approvedPreviewUrl(connection, process.env.GALGOS_PREVIEW_ENDPOINT, true);
  return neon(verified, { fetchOptions: { signal } });
}
