-- Run only inside the guarded preview restore command's transaction.
DELETE FROM galgo.graph_edges;
DELETE FROM galgo.chunks;
DELETE FROM galgo.documents;
DELETE FROM galgo.graph_nodes;

INSERT INTO galgo.documents(id,document_key,repository_path,title,slug,corpus_status,content_hash,git_sha,frontmatter,
  markdown,ingested_at,updated_at,active,retired_at,parser_version,expected_chunks)
SELECT d.id,d.document_key,d.repository_path,d.title,d.slug,d.corpus_status,d.content_hash,d.git_sha,d.frontmatter,
  d.markdown,d.ingested_at,d.updated_at,d.active,d.retired_at,d.parser_version,d.expected_chunks
FROM galgo.corpus_rollback r, LATERAL jsonb_populate_recordset(NULL::galgo.documents,r.documents) d;

INSERT INTO galgo.chunks(id,document_id,chunk_index,heading_path,line_start,line_end,text,content_hash,embedding,
  embedding_model,token_estimate,created_at)
SELECT c.id,c.document_id,c.chunk_index,c.heading_path,c.line_start,c.line_end,c.text,c.content_hash,c.embedding,
  c.embedding_model,c.token_estimate,c.created_at
FROM galgo.corpus_rollback r, LATERAL jsonb_populate_recordset(NULL::galgo.chunks,r.chunks) c;

INSERT INTO galgo.graph_nodes
SELECT n.* FROM galgo.corpus_rollback r, LATERAL jsonb_populate_recordset(NULL::galgo.graph_nodes,r.graph_nodes) n;

INSERT INTO galgo.graph_edges
SELECT e.* FROM galgo.corpus_rollback r, LATERAL jsonb_populate_recordset(NULL::galgo.graph_edges,r.graph_edges) e;

REINDEX INDEX galgo.chunks_bm25;
