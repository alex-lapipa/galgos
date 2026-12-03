import { NextResponse } from 'next/server';
import { buildInstitutionalGraph, type GraphRow } from '@/lib/institutional-graph';
import { institutionalSourcePath } from '@/lib/institutional-map';
import { researchDatabase } from '@/lib/research-database';
import { researchResponse } from '@/lib/research-http';

export async function GET(request: Request) {
  return researchResponse(request, 'institutional-graph', async signal => {
    const sql = researchDatabase(signal);
    const [document] = await sql`SELECT repository_path,frontmatter,updated_at FROM galgo.documents WHERE repository_path=${institutionalSourcePath} AND active=true LIMIT 1`;
    if (!document) return NextResponse.json({ error: 'Canonical institutional graph source is not ingested.' }, { status: 404 });

    const rows = await sql`SELECT sn.node_key AS source_key, sn.label AS source, sn.node_type AS source_type,
      tn.node_key AS target_key, tn.label AS target, tn.node_type AS target_type,
      e.edge_type AS predicate, e.confidence, e.provenance, d.repository_path
      FROM galgo.graph_edges e
      JOIN galgo.graph_nodes sn ON sn.id=e.source_node_id
      JOIN galgo.graph_nodes tn ON tn.id=e.target_node_id
      JOIN galgo.documents d ON d.id=e.document_id
      WHERE d.active=true AND d.repository_path=${institutionalSourcePath} AND e.edge_type <> 'MAPS_NODE'
      ORDER BY e.edge_type, sn.node_key, tn.node_key
      LIMIT 2001` as GraphRow[];
    if (rows.length > 2000) throw new Error('Institutional graph exceeds its response budget');

    return NextResponse.json({
      source: document.repository_path,
      updatedAt: document.updated_at,
      ...buildInstitutionalGraph(document.frontmatter, rows),
      semantics: {
        layout: 'presentation-only',
        confidence: 'curation metadata, not statistical probability',
        relationships: 'explicit stored institutional relationships only',
        metadata: 'document classification and coverage links',
      },
    });
  });
}
