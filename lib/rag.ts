import { normalizeGraphLabel } from './graph-identity';
import { researchDatabase } from './research-database';
import { embed } from 'ai';

import { EMBEDDING_MODEL } from './corpus-integrity';
export { EMBEDDING_MODEL } from './corpus-integrity';

export type RetrievedChunk = {
  chunk_id:string; document_id:string; title:string; repository_path:string; heading_path:string;
  line_start:number; line_end:number; chunk_text:string; semantic_score:number; lexical_score:number; score:number;
};

function diversify(rows:RetrievedChunk[],limit:number,maxPerDocument=2){
 const selected:RetrievedChunk[]=[];const counts=new Map<string,number>();
 for(const row of rows){const count=counts.get(row.document_id)||0;if(count>=maxPerDocument)continue;selected.push(row);counts.set(row.document_id,count+1);if(selected.length>=limit)break;}
 return selected;
}

export async function retrieve(question:string, limit=12, signal?: AbortSignal):Promise<RetrievedChunk[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 30) throw new RangeError('Invalid retrieval limit');
  const { embedding } = await embed({ model: EMBEDDING_MODEL, value: question, abortSignal: signal, maxRetries: 0 });
  const sql = researchDatabase(signal);
  const candidateCount=Math.min(90,Math.max(limit*3,30));
  const rows = await sql`SELECT * FROM galgo.hybrid_search(${question}, ${JSON.stringify(embedding)}::vector, ${candidateCount}, 0.70, 0.30)` as RetrievedChunk[];
  return diversify(rows,limit);
}

// Rank the selected document's chunks before applying the limit so a
// corpus-wide candidate list cannot hide the requested reading.
export async function retrieveDocument(question: string, repositoryPath: string, signal?: AbortSignal): Promise<RetrievedChunk[]> {
  const { embedding } = await embed({ model: EMBEDDING_MODEL, value: question, abortSignal: signal, maxRetries: 0 });
  const sql = researchDatabase(signal);
  const rows = await sql`
    WITH scored AS (
      SELECT c.id AS chunk_id, c.document_id, d.title, d.repository_path,
        c.heading_path, c.line_start, c.line_end, c.text AS chunk_text,
        (1 - (c.embedding <=> ${JSON.stringify(embedding)}::vector))::double precision AS semantic_score,
        ts_rank_cd(c.search_text, plainto_tsquery('simple', ${question}), 32)::double precision AS lexical_score
      FROM galgo.chunks c
      JOIN galgo.documents d ON d.id = c.document_id
      WHERE d.active AND d.repository_path = ${repositoryPath} AND c.embedding IS NOT NULL
    )
    SELECT *, (0.70 * semantic_score + 0.30 * lexical_score)::double precision AS score
    FROM scored ORDER BY score DESC, line_start, chunk_id LIMIT 8
  `;
  return rows as RetrievedChunk[];
}

export async function graphContext(labels:string[], limit=30, signal?: AbortSignal) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 30) throw new RangeError('Invalid graph limit');
  const clean = labels.map(normalizeGraphLabel).filter(Boolean).slice(0,12);
  if (!clean.length) return [];
  const sql=researchDatabase(signal);
  return sql`SELECT sn.label AS source, e.edge_type, tn.label AS target, d.repository_path, e.provenance, e.confidence
    FROM galgo.graph_edges e
    JOIN galgo.graph_nodes sn ON sn.id=e.source_node_id
    JOIN galgo.graph_nodes tn ON tn.id=e.target_node_id
    JOIN galgo.documents d ON d.id=e.document_id
    WHERE d.active=true AND (sn.normalized_label = ANY(${clean}) OR tn.normalized_label = ANY(${clean}))
    ORDER BY e.confidence DESC LIMIT ${limit}`;
}
