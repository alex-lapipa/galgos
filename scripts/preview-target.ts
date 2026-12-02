import { approvedPreviewUrl } from '../lib/neon-target';

export function previewDatabaseUrl(env: Readonly<Record<string, string | undefined>> = process.env): string {
  if (env.VERCEL_ENV === 'production' || env.VERCEL_TARGET_ENV === 'production') {
    throw new Error('Database writes require an isolated GALGOS Neon preview target.');
  }
  // Writer commands use a direct session for advisory locks.
  return approvedPreviewUrl(env.GALGOS_PREVIEW_DATABASE_URL, env.GALGOS_PREVIEW_ENDPOINT, false);
}
