import { readFileSync } from 'node:fs';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { graphEdgeId, graphNodeId } from './graph-identity';
import { buildInstitutionalGraph, type GraphRow } from './institutional-graph';
import { institutionalGraphView, resolveGraphSelection } from './institutional-graph-view';
import { institutionalMentions, institutionalSourcePath } from './institutional-map';

const { data: canonical } = matter(readFileSync(institutionalSourcePath, 'utf8'));
const rows: GraphRow[] = canonical.graph_relationships.map((edge: {
  subject: string; subject_type: string; object: string; object_type: string; predicate: string; confidence: number;
}) => ({
  source_key: graphNodeId(edge.subject_type, edge.subject),
  source: edge.subject,
  source_type: edge.subject_type,
  target_key: graphNodeId(edge.object_type, edge.object),
  target: edge.object,
  target_type: edge.object_type,
  predicate: edge.predicate,
  confidence: edge.confidence,
  repository_path: institutionalSourcePath,
  provenance: { source: 'frontmatter.graph_relationships', repository_path: institutionalSourcePath },
}));

const metadata: GraphRow = {
  source_key: graphNodeId('document', 'Institutional map'),
  source: 'Institutional map',
  source_type: 'document',
  target_key: graphNodeId('geography', 'Spain'),
  target: 'Spain',
  target_type: 'geography',
  predicate: 'COVERS_GEOGRAPHY',
  confidence: '1.000',
  repository_path: institutionalSourcePath,
  provenance: { source: 'frontmatter', repository_path: institutionalSourcePath, private_note: 'omit' },
};

describe('institutional graph contract', () => {
  it('resolves canonical labels without accents and only documented distinct acronym tokens', () => {
    expect(institutionalMentions('¿Qué hace la Federacion Espanola de Galgos?')).toContain('Federación Española de Galgos');
    expect(institutionalMentions('¿Cómo se relacionan FEG y RFEC?')).toEqual([
      'Federación Española de Galgos', 'Real Federación Española de Caza',
    ]);
    expect(institutionalMentions('feg, PREFEG y RFECX')).toEqual([]);
  });

  it('keeps canonical relationships and metadata endpoints separate and closed', () => {
    const graph = buildInstitutionalGraph(canonical, [metadata, ...rows]);
    expect(graph.nodes).toHaveLength(canonical.graph_nodes.length);
    expect(graph.relationships).toHaveLength(rows.length);
    expect(graph.metadata.relationships).toHaveLength(1);
    expect(graph.metadata.relationships[0].provenance).not.toHaveProperty('private_note');
    for (const layer of [graph, graph.metadata]) {
      const nodeIds = new Set(layer.nodes.map(n => n.id));
      for (const relationship of layer.relationships) {
        expect(nodeIds.has(relationship.sourceId)).toBe(true);
        expect(nodeIds.has(relationship.targetId)).toBe(true);
        expect(relationship.provenance.repository_path).toBe(institutionalSourcePath);
      }
    }
  });

  it('rejects missing curated edges and frontmatter with unknown typed endpoints', () => {
    expect(() => buildInstitutionalGraph(canonical, rows.slice(1))).toThrow('missing stored relationships');
    const invalid = {
      ...canonical,
      graph_relationships: canonical.graph_relationships.map((edge: object, i: number) =>
        i === 0 ? { ...edge, subject_type: 'law' } : edge),
    };
    expect(() => buildInstitutionalGraph(invalid, rows)).toThrow('unknown endpoint');
  });

  it('retains existing node and edge deep links through a fallback or reorder', () => {
    const edge = rows[0];
    const edgeId = graphEdgeId(edge.source_key, edge.predicate, edge.target_key);
    for (const graph of [null, buildInstitutionalGraph(canonical, rows), buildInstitutionalGraph(canonical, [...rows].reverse())]) {
      const view = institutionalGraphView(graph);
      expect(resolveGraphSelection(view, 'feg')).toMatchObject({ kind: 'node', node: { id: edge.source_key } });
      expect(resolveGraphSelection(view, undefined, 'e1')).toMatchObject({ kind: 'edge', edge: { id: edgeId } });
      expect(resolveGraphSelection(view, undefined, edgeId)).toMatchObject({ kind: 'edge', edge: { id: edgeId } });
    }
  });
});
