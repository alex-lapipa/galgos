import { researchDatabase } from '@/lib/research-database';
import { listCorpus } from '@/lib/corpus';
import { EMBEDDING_MODEL } from '@/lib/corpus-integrity';
import { assessCorpus, type IngestionIdentity, type PublishedDocument } from '@/lib/research-readiness';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: Request) {
  const deployedGitSha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GALGOS_DEPLOYMENT_SHA || null;
  const generationModel = process.env.RAG_GENERATION_MODEL || 'openai/gpt-5.6-sol';
  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(6000)]);
    const sql = researchDatabase(signal);
    const [manifest, rows] = await Promise.all([listCorpus(), sql`SELECT
      (SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'key', d.document_key, 'hash', d.content_hash, 'parserVersion', to_jsonb(d)->>'parser_version',
        'expectedChunks', to_jsonb(d)->'expected_chunks', 'chunks', COALESCE(c.chunks, '[]'::jsonb)
      )), '[]'::jsonb) FROM galgo.documents d
      LEFT JOIN LATERAL (
        SELECT jsonb_agg(jsonb_build_object(
          'index', chunk_index, 'hash', content_hash, 'embedded', embedding IS NOT NULL, 'model', embedding_model
        ) ORDER BY chunk_index) AS chunks FROM galgo.chunks WHERE document_id=d.id
      ) c ON true WHERE d.active) AS documents,
      (SELECT jsonb_build_object('gitSha', git_sha, 'parserVersion', parser_version,
        'embeddingModel', embedding_model, 'completedAt', completed_at,
        'fingerprint', to_jsonb(r)->>'corpus_fingerprint')
        FROM galgo.ingestion_runs r WHERE status='completed' ORDER BY completed_at DESC NULLS LAST LIMIT 1) AS ingestion,
      EXISTS(SELECT 1 FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid
        JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='galgo' AND c.relname='chunks_bm25'
        AND i.indisvalid AND i.indisready) AS index_ready,
      (SELECT count(*)::int FROM galgo.documents WHERE NOT active) AS retired,
      (SELECT count(*)::int FROM galgo.graph_nodes) AS graph_nodes,
      (SELECT count(*)::int FROM galgo.graph_edges e JOIN galgo.documents d ON d.id=e.document_id WHERE d.active) AS graph_edges`]);
    const row = rows[0];
    const published = row.documents as PublishedDocument[];
    const ingestion = row.ingestion as IngestionIdentity | null;
    const checks = assessCorpus(manifest, published, ingestion, deployedGitSha,
      process.env.GALGOS_EXPECTED_INGESTION_SHA, row.index_ready === true);
    const chunks = published.flatMap(document => document.chunks);
    const warningCount = manifest.reduce((total, doc) => total + doc.policyWarnings.length, 0);
    return Response.json({
      status: checks.healthy ? 'healthy' : 'degraded',
      deployedGitSha,
      manifest: { expectedDocuments: manifest.length, activeDocuments: published.length,
        missing: checks.missing, unexpected: checks.unexpected, incomplete: checks.incomplete },
      corpusPolicy: { explicitMetadataMigrationComplete: warningCount === 0, warningCount },
      retrieval: { activeChunks: chunks.length, embeddedChunks: chunks.filter(chunk => chunk.embedded).length,
        embeddingsComplete: checks.embeddingsComplete, embeddingModel: EMBEDDING_MODEL, generationModel,
        maxChunksPerDocument: 2 },
      graph: { nodes: row.graph_nodes, activeEdges: row.graph_edges },
      lifecycle: { retiredDocuments: row.retired },
      ingestion,
      checks: { manifestSynced: checks.manifestSynced, embeddingsComplete: checks.embeddingsComplete,
        deploymentSynced: checks.deploymentSynced, indexReady: checks.indexReady },
    }, { status: checks.healthy ? 200 : 503, headers });
  } catch {
    console.error(JSON.stringify({ event: 'research_readiness_failed', status: 503 }));
    return Response.json({ status: 'unavailable', deployedGitSha }, { status: 503, headers });
  }
}
