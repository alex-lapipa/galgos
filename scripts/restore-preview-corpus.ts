import { readFile } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';
import { previewDatabaseUrl } from './preview-target';
import { CORPUS_LOCK, publishAtomically } from './corpus-transaction';

async function main() {
  const expectedActiveRun = process.argv[2];
  if (!expectedActiveRun || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(expectedActiveRun)) {
    throw new Error('Provide the expected active ingestion run ID');
  }
  const pool = new Pool({ connectionString: previewDatabaseUrl() });
  try {
    const client = await pool.connect();
    try {
      const lock = await client.query('SELECT pg_try_advisory_lock(hashtext($1)) AS held', [CORPUS_LOCK]);
      if (!lock.rows[0]?.held) throw new Error('A corpus writer already holds the lock');
      await client.query("SET lock_timeout = '10s'");
      await client.query("SET statement_timeout = '90s'");
      await publishAtomically(query => client.query(query), async () => {
        const { rows } = await client.query<{ previous: string; documents: number; chunks: number; edges: number }>(`
          SELECT restored_run_id::text AS previous, jsonb_array_length(documents) AS documents,
            jsonb_array_length(chunks) AS chunks, jsonb_array_length(graph_edges) AS edges
          FROM galgo.corpus_rollback WHERE replaced_by_run_id=$1
            AND replaced_by_run_id=(SELECT id FROM galgo.ingestion_runs WHERE status='completed'
              ORDER BY completed_at DESC NULLS LAST LIMIT 1)`, [expectedActiveRun]);
        const snapshot = rows[0];
        if (!snapshot?.documents || !snapshot.chunks) throw new Error('Rollback snapshot does not match the active run');
        await client.query(await readFile(new URL('../db/restore-preview-corpus.sql', import.meta.url), 'utf8'));
        const restored = await client.query<{ documents: number; chunks: number; edges: number }>(`SELECT
          (SELECT count(*)::int FROM galgo.documents) AS documents,
          (SELECT count(*)::int FROM galgo.chunks) AS chunks,
          (SELECT count(*)::int FROM galgo.graph_edges) AS edges`);
        if (restored.rows[0]?.documents !== snapshot.documents || restored.rows[0]?.chunks !== snapshot.chunks
            || restored.rows[0]?.edges !== snapshot.edges) throw new Error('Rollback verification failed');
        await client.query("UPDATE galgo.ingestion_runs SET status='rolled_back' WHERE id=$1", [expectedActiveRun]);
      });
      console.log(JSON.stringify({ event: 'preview_corpus_rolled_back', replacedRun: expectedActiveRun }));
    } finally {
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

main().catch(() => {
  console.error(JSON.stringify({ event: 'preview_corpus_rollback_failed' }));
  process.exitCode = 1;
});
