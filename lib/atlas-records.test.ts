import { describe, expect, it } from 'vitest';
import { atlasArchiveRecords } from './atlas-records';
import { getCorpusDocument } from './corpus';
import config from '../next.config';

describe('Atlas source links', () => {
  it.each(Object.values(atlasArchiveRecords))('resolves $previousSlug to a public reading', async ({ previousSlug, slug }) => {
    const document = await getCorpusDocument(slug);
    expect(document?.sourceRole).toBe('object_record');
    expect(document?.status).toBe('canonical');
    expect(await config.redirects?.()).toContainEqual({
      source: `/archive/${previousSlug}`,
      destination: `/archive/${slug}`,
      permanent: true,
    });
  });
});
