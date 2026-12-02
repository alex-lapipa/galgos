import { readFile } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';
import { previewDatabaseUrl } from './preview-target';
import { CORPUS_LOCK, publishAtomically } from './corpus-transaction';

const files = ['0002_rag_vector_graph.sql', '0003_corpus_lifecycle.sql', '0004_atomic_corpus.sql', '0005_corpus_rollback.sql'];

async function main() {
  const pool = new Pool({ connectionString: previewDatabaseUrl() });
  try {
    const client = await pool.connect();
    try {
      const lock = await client.query('SELECT pg_try_advisory_lock(hashtext($1)) AS held', [CORPUS_LOCK]);
      if (!lock.rows[0]?.held) throw new Error('A corpus writer already holds the lock');
      await publishAtomically(query => client.query(query), async () => {
        for (const file of files) {
          const migration = await readFile(new URL(`../db/migrations/${file}`, import.meta.url), 'utf8');
          await client.query(migration.replace(/^BEGIN;\s*/i, '').replace(/\s*COMMIT;\s*$/i, ''));
        }
      });
      console.log('RAG schema migrated on the configured preview endpoint');
    } finally {
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

main().catch(() => {
  console.error('[migration] failed. Verify target identity and migration prerequisites.');
  process.exitCode = 1;
});
