import { describe, expect, it } from 'vitest';
import { previewDatabaseUrl } from './preview-target';

const endpoint = 'ep-test-preview-example';
const url = `postgresql://test:test@${endpoint}.eu-west-2.aws.neon.tech/test?sslmode=require`;

describe('database write target', () => {
  it('accepts a separate matching preview URL', () => {
    expect(previewDatabaseUrl({ GALGOS_PREVIEW_ENDPOINT: endpoint, GALGOS_PREVIEW_DATABASE_URL: url })).toBe(url);
  });

  it.each([
    { DATABASE_URL: url },
    { VERCEL_ENV: 'production', GALGOS_PREVIEW_ENDPOINT: endpoint, GALGOS_PREVIEW_DATABASE_URL: url },
    { GALGOS_PREVIEW_ENDPOINT: 'ep-blue-fog-b2afma4h', GALGOS_PREVIEW_DATABASE_URL: url },
    { GALGOS_PREVIEW_ENDPOINT: endpoint, GALGOS_PREVIEW_DATABASE_URL: url.replace(endpoint, endpoint + '-pooler') },
    { GALGOS_PREVIEW_ENDPOINT: 'ep-other', GALGOS_PREVIEW_DATABASE_URL: url },
    { GALGOS_PREVIEW_ENDPOINT: endpoint, GALGOS_PREVIEW_DATABASE_URL: url.replace('require', 'disable') },
    { GALGOS_PREVIEW_ENDPOINT: endpoint, GALGOS_PREVIEW_DATABASE_URL: url + '&host=other.example' },
  ])('rejects unsafe configuration %#', env => {
    expect(() => previewDatabaseUrl(env)).toThrow();
  });
});
