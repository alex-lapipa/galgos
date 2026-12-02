import { describe, expect, it } from 'vitest';
import { documentHash, EMBEDDING_MODEL, hash, PARSER_VERSION } from './corpus-integrity';
import type { CorpusDoc } from './corpus';
import { assessCorpus, type IngestionIdentity, type PublishedDocument } from './research-readiness';

const deployed = 'a'.repeat(40);
const document: CorpusDoc = { path: 'example.md', slug: 'example', title: 'Example',
  body: '# Galgo\nExample', frontmatter: {}, status: 'canonical', sourceRole: 'primary_source', policyWarnings: [] };
const published: PublishedDocument = { key: document.path, hash: documentHash(document), parserVersion: null, expectedChunks: null,
  chunks: [{ index: 0, hash: hash(document.body), embedded: true, model: EMBEDDING_MODEL }] };
const ingestion: IngestionIdentity = { gitSha: deployed, parserVersion: PARSER_VERSION, embeddingModel: EMBEDDING_MODEL,
  completedAt: '2026-08-31T23:56:00Z', fingerprint: null };

describe('research readiness', () => {
  it('accepts a legacy release only with complete matching data and identities', () => {
    expect(assessCorpus([document], [published], ingestion, deployed, undefined, true).healthy).toBe(true);
    expect(assessCorpus([document], [published], ingestion, null, undefined, true).healthy).toBe(false);
    expect(assessCorpus([document], [published], null, deployed, undefined, true).healthy).toBe(false);
  });

  it('rejects missing chunks and an invalid index', () => {
    expect(assessCorpus([document], [{ ...published, chunks: [] }], ingestion, deployed, undefined, true).healthy).toBe(false);
    expect(assessCorpus([document], [published], ingestion, deployed, undefined, false).healthy).toBe(false);
  });
});
