import { corpusFingerprint, documentHash, EMBEDDING_MODEL, hash, PARSER_VERSION, splitCorpusDocument } from './corpus-integrity';
import type { CorpusDoc } from './corpus';

export type PublishedDocument = {
  key: string;
  hash: string;
  parserVersion: string | null;
  expectedChunks: number | null;
  chunks: { index: number; hash: string; embedded: boolean; model: string | null }[];
};
export type IngestionIdentity = {
  gitSha: string;
  parserVersion: string;
  embeddingModel: string;
  fingerprint: string | null;
  completedAt: string;
};

const sha = /^[a-f0-9]{40}$/i;

export function assessCorpus(
  manifest: CorpusDoc[],
  published: PublishedDocument[],
  ingestion: IngestionIdentity | null,
  deploymentSha: string | null,
  expectedIngestionSha: string | undefined,
  indexReady: boolean,
) {
  const keys = new Map(published.map(document => [document.key, document]));
  const expected = new Set(manifest.map(document => document.documentId || document.path));
  const missing = [...expected].filter(key => !keys.has(key));
  const unexpected = [...keys.keys()].filter(key => !expected.has(key));
  const incomplete = manifest.filter(doc => {
    const row = keys.get(doc.documentId || doc.path);
    if (!row || row.hash !== documentHash(doc)) return true;
    const chunks = splitCorpusDocument(doc.body);
    if (row.chunks.length !== chunks.length) return true;
    if (ingestion?.fingerprint && (row.parserVersion !== PARSER_VERSION || row.expectedChunks !== chunks.length)) return true;
    return row.chunks.some((chunk, index) => !chunk.embedded || chunk.model !== EMBEDDING_MODEL ||
      chunk.index !== index || chunk.hash !== hash(chunks[index].text));
  }).length;

  const manifestSynced = expected.size > 0 && missing.length === 0 && unexpected.length === 0;
  const embeddingsComplete = manifestSynced && incomplete === 0;
  const deployedIdentity = !!deploymentSha && sha.test(deploymentSha);
  const completedIdentity = !!ingestion?.gitSha && sha.test(ingestion.gitSha) &&
    Number.isFinite(Date.parse(ingestion.completedAt)) && ingestion.embeddingModel === EMBEDDING_MODEL &&
    ingestion.parserVersion === PARSER_VERSION;
  const deploymentSynced = deployedIdentity && completedIdentity &&
    (ingestion?.fingerprint ? ingestion.fingerprint === corpusFingerprint(manifest)
      : ingestion?.gitSha === (expectedIngestionSha ?? deploymentSha));
  return {
    missing, unexpected, incomplete, manifestSynced, embeddingsComplete, deploymentSynced, indexReady,
    healthy: embeddingsComplete && deploymentSynced && indexReady,
  };
}
