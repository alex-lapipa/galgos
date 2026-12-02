import { previewDatabaseUrl } from './preview-target';
import { execSync } from 'node:child_process';
import { Pool, type PoolClient } from '@neondatabase/serverless';
import { embedMany } from 'ai';
import { listCorpus, type CorpusDoc } from '../lib/corpus';
import { corpusFingerprint, documentHash, EMBEDDING_DIMENSIONS, EMBEDDING_MODEL, hash, PARSER_VERSION, splitCorpusDocument } from '../lib/corpus-integrity';
import { CORPUS_LOCK, publishAtomically } from './corpus-transaction';

type JsonObject=Record<string,unknown>;
type ExplicitNode={type:string;label:string;properties:JsonObject};
type ExplicitRelationship={subject:string;subjectType:string;predicate:string;object:string;objectType:string;confidence:number;properties:JsonObject};

function norm(v:string){return v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ')}
function arr(v:unknown):string[]{return Array.isArray(v)?v.map(String).map(x=>x.trim()).filter(Boolean):typeof v==='string'?v.split(/[,;|]/).map(x=>x.trim()).filter(Boolean):[]}
function obj(v:unknown):JsonObject{return v&&typeof v==='object'&&!Array.isArray(v)?v as JsonObject:{}}
function objects(v:unknown):JsonObject[]{return Array.isArray(v)?v.map(obj).filter(x=>Object.keys(x).length>0):[]}
function edgeType(v:string){return v.trim().toUpperCase().replace(/[^A-Z0-9]+/g,'_').replace(/^_+|_+$/g,'')}

function graphValues(data:JsonObject){
  const groups:[string,string,string[]][]=[
    ['topic','COVERS_TOPIC',arr(data.topics)],['geography','COVERS_GEOGRAPHY',arr(data.geographies)],
    ['period','COVERS_PERIOD',arr(data.period_labels??data.periods).concat(data.period_start||data.period_end?[`${String(data.period_start??'?')}–${String(data.period_end??'?')}`]:[])],['person','MENTIONS_PERSON',arr(data.people)],
    ['entity','MENTIONS_ENTITY',arr(data.entities)],['dog_type','DISCUSSES_DOG_TYPE',arr(data.dog_types??data.breeds)],
    ['language','USES_LANGUAGE',arr(data.source_languages??data.languages)]
  ]; return groups;
}

function explicitNodes(data:JsonObject):ExplicitNode[]{return objects(data.graph_nodes).flatMap(item=>{const type=String(item.type??'').trim();const label=String(item.label??'').trim();return type&&label?[{type,label,properties:obj(item.properties)}]:[]})}
function explicitRelationships(data:JsonObject):ExplicitRelationship[]{return objects(data.graph_relationships).flatMap(item=>{const subject=String(item.subject??'').trim();const subjectType=String(item.subject_type??'entity').trim();const predicate=edgeType(String(item.predicate??''));const object=String(item.object??'').trim();const objectType=String(item.object_type??'entity').trim();const parsed=Number(item.confidence??1);const confidence=Number.isFinite(parsed)?Math.max(0,Math.min(1,parsed)):1;return subject&&predicate&&object?[{subject,subjectType,predicate,object,objectType,confidence,properties:obj(item.properties)}]:[]})}

function graphSignatures(key: string, frontmatter: JsonObject) {
  const documentNode = `document:${norm(key)}`;
  const signatures = new Set<string>();
  const add = (source: string, edge: string, target: string) => signatures.add(JSON.stringify([source, edge, target]));
  for (const [type, edge, values] of graphValues(frontmatter)) {
    for (const value of values) add(documentNode, edge, `${type}:${norm(value)}`);
  }
  for (const node of explicitNodes(frontmatter)) {
    add(documentNode, 'MAPS_NODE', `${node.type}:${norm(node.label)}`);
  }
  for (const rel of explicitRelationships(frontmatter)) {
    add(`${rel.subjectType}:${norm(rel.subject)}`, rel.predicate, `${rel.objectType}:${norm(rel.object)}`);
  }
  return signatures;
}

async function main() {
  const pool = new Pool({ connectionString: previewDatabaseUrl() });
  try {
    const client = await pool.connect();
    try {
      await ingest(client);
    } finally {
      // Destroy the physical session so an uncertain unlock cannot leave a
      // reusable connection holding the advisory lock.
      client.release(true);
    }
  } finally {
    await pool.end();
  }
}

async function ingest(client: PoolClient) {
  const sql = async (parts: TemplateStringsArray, ...values: unknown[]): Promise<Record<string, unknown>[]> => {
    const text = parts.reduce((query, part, index) => query + (index ? `$${index}` : '') + part, '');
    return (await client.query(text, values)).rows;
  };

  const [lock] = await sql`SELECT pg_try_advisory_lock(hashtext(${CORPUS_LOCK})) AS held`;
  if (!lock.held) throw new Error('Another corpus writer holds the lock');
  await client.query("SET lock_timeout = '10s'");
  await client.query("SET statement_timeout = '60s'");
  const gitSha = process.env.VERCEL_GIT_COMMIT_SHA
    || execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  if (!/^[0-9a-f]{40}$/i.test(gitSha)) throw new Error('A full corpus source commit is required');
  const docs = await listCorpus();
  if (!docs.length) throw new Error('The publication manifest is empty');
  const fingerprint = corpusFingerprint(docs);
  const manifestKeys = docs.map(doc => doc.documentId || doc.path);
  const [run] = await sql`INSERT INTO galgo.ingestion_runs(git_sha, embedding_model, parser_version, documents, status, corpus_fingerprint)
    VALUES(${gitSha}, ${EMBEDDING_MODEL}, ${PARSER_VERSION}, ${docs.length}, 'running', ${fingerprint}) RETURNING id`;
  const runId = run.id;

  try {
    const prepared: { key: string; doc: CorpusDoc; parts: ReturnType<typeof splitCorpusDocument>; cHash: string; embeddings: number[][]; expectedEdges: Set<string> }[] = [];
    for (const doc of docs) {
      const key = doc.documentId || doc.path;
      const raw = doc.body;
      const parts = splitCorpusDocument(raw);
      const cHash = documentHash(doc);
      const [existing] = await sql`SELECT id, active, content_hash, parser_version, expected_chunks
        FROM galgo.documents WHERE document_key=${key}`;
      const expectedEdges = graphSignatures(key, doc.frontmatter);
      if (existing?.active && existing.content_hash === cHash && existing.parser_version === PARSER_VERSION
          && existing.expected_chunks === parts.length) {
        const rows = await sql`SELECT chunk_index, heading_path, line_start, line_end, content_hash, embedding_model,
            embedding IS NOT NULL AS embedded
          FROM galgo.chunks WHERE document_id=${existing.id} ORDER BY chunk_index`;
        const edges = await sql`SELECT source.node_key AS source, e.edge_type, target.node_key AS target
          FROM galgo.graph_edges e JOIN galgo.graph_nodes source ON source.id=e.source_node_id
          JOIN galgo.graph_nodes target ON target.id=e.target_node_id WHERE e.document_id=${existing.id}`;
        const chunksComplete = rows.length === parts.length && rows.every((row, i) => row.chunk_index === i
          && row.content_hash === hash(parts[i].text) && row.heading_path === parts[i].heading
          && row.line_start === parts[i].lineStart && row.line_end === parts[i].lineEnd
          && row.embedded && row.embedding_model === EMBEDDING_MODEL);
        const graphComplete = edges.length === expectedEdges.size && edges.every(edge =>
          expectedEdges.has(JSON.stringify([edge.source, edge.edge_type, edge.target])));
        if (chunksComplete && graphComplete) continue;
      }

      const embeddings: number[][] = [];
      for (let offset = 0; offset < parts.length; offset += 40) {
        const batch = parts.slice(offset, offset + 40);
        const output = await embedMany({
          model: EMBEDDING_MODEL, values: batch.map(part => part.text), maxRetries: 1,
          abortSignal: AbortSignal.timeout(45_000),
        });
        if (output.embeddings.length !== batch.length || output.embeddings.some(vector =>
          vector.length !== EMBEDDING_DIMENSIONS || vector.some(value => !Number.isFinite(value)))) {
          throw new Error('Embedding batch is incomplete');
        }
        embeddings.push(...output.embeddings);
      }
      prepared.push({ key, doc, parts, cHash, embeddings, expectedEdges });
    }

    await publishAtomically(query => client.query(query), async () => {
      const [previous] = await sql`SELECT id FROM galgo.ingestion_runs WHERE status='completed'
        ORDER BY completed_at DESC NULLS LAST LIMIT 1`;
      const [retirements] = await sql`SELECT count(*)::int AS count FROM galgo.documents WHERE active
        AND NOT (document_key=ANY(${manifestKeys}::text[]))`;
      if (previous && (prepared.length || retirements.count)) {
        await sql`INSERT INTO galgo.corpus_rollback(singleton,replaced_by_run_id,restored_run_id,documents,chunks,graph_nodes,graph_edges)
          VALUES(true,${runId},${previous.id},
            COALESCE((SELECT jsonb_agg(to_jsonb(d)-'search_text') FROM galgo.documents d),'[]'::jsonb),
            COALESCE((SELECT jsonb_agg(to_jsonb(c)-'search_text') FROM galgo.chunks c),'[]'::jsonb),
            COALESCE((SELECT jsonb_agg(to_jsonb(n)) FROM galgo.graph_nodes n),'[]'::jsonb),
            COALESCE((SELECT jsonb_agg(to_jsonb(e)) FROM galgo.graph_edges e),'[]'::jsonb))
          ON CONFLICT(singleton) DO UPDATE SET replaced_by_run_id=excluded.replaced_by_run_id,
            restored_run_id=excluded.restored_run_id,documents=excluded.documents,chunks=excluded.chunks,
            graph_nodes=excluded.graph_nodes,graph_edges=excluded.graph_edges`;
      }
      for (const { key, doc, parts, cHash, embeddings, expectedEdges } of prepared) {
        const fm = doc.frontmatter;
        const [row] = await sql`INSERT INTO galgo.documents(document_key,repository_path,title,slug,corpus_status,
          content_hash,git_sha,frontmatter,markdown,active,retired_at,parser_version,expected_chunks)
          VALUES(${key},${doc.path},${doc.title},${doc.slug},${doc.status},${cHash},${gitSha},${JSON.stringify(fm)}::jsonb,
            ${doc.body},true,NULL,${PARSER_VERSION},${parts.length})
          ON CONFLICT(document_key) DO UPDATE SET repository_path=excluded.repository_path,title=excluded.title,
            slug=excluded.slug,corpus_status=excluded.corpus_status,content_hash=excluded.content_hash,git_sha=excluded.git_sha,
            frontmatter=excluded.frontmatter,markdown=excluded.markdown,active=true,retired_at=NULL,
            parser_version=excluded.parser_version,expected_chunks=excluded.expected_chunks,updated_at=now(),ingested_at=now()
          RETURNING id`;
        const documentId = row.id;
        await sql`DELETE FROM galgo.graph_edges WHERE document_id=${documentId}`;
        await sql`DELETE FROM galgo.chunks WHERE document_id=${documentId}`;
        for (const [index, part] of parts.entries()) {
          await sql`INSERT INTO galgo.chunks(document_id,chunk_index,heading_path,line_start,line_end,text,content_hash,embedding,embedding_model,token_estimate)
            VALUES(${documentId},${index},${part.heading},${part.lineStart},${part.lineEnd},${part.text},
              ${hash(part.text)},${JSON.stringify(embeddings[index])}::vector,${EMBEDDING_MODEL},${Math.ceil(part.text.length / 4)})`;
        }
        const dKey=`document:${norm(key)}`;const dn=await sql`INSERT INTO galgo.graph_nodes(node_key,node_type,label,normalized_label,properties) VALUES(${dKey},'document',${doc.title},${norm(doc.title)},${JSON.stringify({repository_path:doc.path,document_key:key})}::jsonb) ON CONFLICT(node_key) DO UPDATE SET label=excluded.label,normalized_label=excluded.normalized_label,properties=galgo.graph_nodes.properties||excluded.properties,updated_at=now() RETURNING id`;const sourceId=dn[0].id;
        for(const [type,edge,values] of graphValues(fm))for(const value of values){const nKey=`${type}:${norm(value)}`;const target=await sql`INSERT INTO galgo.graph_nodes(node_key,node_type,label,normalized_label) VALUES(${nKey},${type},${value},${norm(value)}) ON CONFLICT(node_key) DO UPDATE SET label=excluded.label,updated_at=now() RETURNING id`;await sql`INSERT INTO galgo.graph_edges(source_node_id,edge_type,target_node_id,document_id,provenance,confidence) VALUES(${sourceId},${edge},${target[0].id},${documentId},${JSON.stringify({source:'frontmatter',repository_path:doc.path})}::jsonb,1.0) ON CONFLICT DO NOTHING`}
        for(const node of explicitNodes(fm)){const nKey=`${node.type}:${norm(node.label)}`;const target=await sql`INSERT INTO galgo.graph_nodes(node_key,node_type,label,normalized_label,properties) VALUES(${nKey},${node.type},${node.label},${norm(node.label)},${JSON.stringify(node.properties)}::jsonb) ON CONFLICT(node_key) DO UPDATE SET label=excluded.label,properties=galgo.graph_nodes.properties||excluded.properties,updated_at=now() RETURNING id`;await sql`INSERT INTO galgo.graph_edges(source_node_id,edge_type,target_node_id,document_id,provenance,confidence) VALUES(${sourceId},'MAPS_NODE',${target[0].id},${documentId},${JSON.stringify({source:'frontmatter.graph_nodes',repository_path:doc.path})}::jsonb,1.0) ON CONFLICT DO NOTHING`}
        for(const rel of explicitRelationships(fm)){const sourceKey=`${rel.subjectType}:${norm(rel.subject)}`;const targetKey=`${rel.objectType}:${norm(rel.object)}`;const source=await sql`INSERT INTO galgo.graph_nodes(node_key,node_type,label,normalized_label) VALUES(${sourceKey},${rel.subjectType},${rel.subject},${norm(rel.subject)}) ON CONFLICT(node_key) DO UPDATE SET label=excluded.label,updated_at=now() RETURNING id`;const target=await sql`INSERT INTO galgo.graph_nodes(node_key,node_type,label,normalized_label) VALUES(${targetKey},${rel.objectType},${rel.object},${norm(rel.object)}) ON CONFLICT(node_key) DO UPDATE SET label=excluded.label,updated_at=now() RETURNING id`;await sql`INSERT INTO galgo.graph_edges(source_node_id,edge_type,target_node_id,document_id,provenance,confidence) VALUES(${source[0].id},${rel.predicate},${target[0].id},${documentId},${JSON.stringify({source:'frontmatter.graph_relationships',repository_path:doc.path,...rel.properties})}::jsonb,${rel.confidence}) ON CONFLICT DO NOTHING`}
        const [edgeTotal] = await sql`SELECT count(*)::int AS count FROM galgo.graph_edges WHERE document_id=${documentId}`;
        if (edgeTotal.count !== expectedEdges.size) throw new Error('Graph publication is incomplete');
      }
      await sql`UPDATE galgo.documents SET active=false,retired_at=COALESCE(retired_at,now()),updated_at=now()
        WHERE active AND NOT (document_key=ANY(${manifestKeys}::text[]))`;
      if (prepared.length || retirements.count) {
        // A regular REINDEX is transactional. On failure the prior index and
        // all preceding writes remain committed as one intact release.
        await client.query('REINDEX INDEX galgo.chunks_bm25');
      }
      const [integrity] = await sql`SELECT count(*)::int AS bad_documents FROM galgo.documents d
        WHERE d.active AND (d.parser_version IS DISTINCT FROM ${PARSER_VERSION}
          OR d.expected_chunks IS NULL OR d.expected_chunks <> (
            SELECT count(*) FROM galgo.chunks c WHERE c.document_id=d.id AND c.embedding IS NOT NULL
              AND c.embedding_model=${EMBEDDING_MODEL}
          ) OR d.expected_chunks <> (SELECT count(*) FROM galgo.chunks c WHERE c.document_id=d.id))`;
      if (integrity.bad_documents !== 0) throw new Error('Corpus publication is incomplete');
      if (previous && !prepared.length && !retirements.count) {
        const [published] = await sql`SELECT corpus_fingerprint FROM galgo.corpus_publications WHERE run_id=${previous.id}`;
        if (published?.corpus_fingerprint === fingerprint) {
          await sql`UPDATE galgo.ingestion_runs SET status='unchanged',completed_at=now() WHERE id=${runId}`;
          return;
        }
      }
      await sql`UPDATE galgo.ingestion_runs SET
        chunks=(SELECT count(*) FROM galgo.chunks c JOIN galgo.documents d ON d.id=c.document_id WHERE d.active),
        embedded_chunks=(SELECT count(*) FROM galgo.chunks c JOIN galgo.documents d ON d.id=c.document_id WHERE d.active AND c.embedding IS NOT NULL),
        graph_nodes=(SELECT count(*) FROM galgo.graph_nodes),
        graph_edges=(SELECT count(*) FROM galgo.graph_edges e JOIN galgo.documents d ON d.id=e.document_id WHERE d.active),
        status='completed',completed_at=now()
        WHERE id=${runId}`;
      await sql`INSERT INTO galgo.corpus_publications(run_id,corpus_fingerprint,previous_run_id)
        VALUES(${runId},${fingerprint},${previous?.id ?? null})`;
    });

    console.log(JSON.stringify({ event: 'corpus_published', gitSha, documents: docs.length, changed: prepared.length }));
  } catch (error) {
    await sql`UPDATE galgo.ingestion_runs SET status='failed', completed_at=now()
      WHERE id=${runId} AND status='running'`.catch(() => undefined);
    throw error;
  }
}

main().catch(() => {
  console.error(JSON.stringify({ event: 'corpus_ingestion_failed' }));
  process.exitCode = 1;
});
