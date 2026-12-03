import { z } from 'zod';
import { graphEdgeId, graphNodeId } from './graph-identity';
import { institutionalSourcePath } from './institutional-map';

const nodeType = z.enum(['organization', 'law', 'policy', 'event']);
const predicate = z.enum([
  'COLLABORATES_WITH',
  'FUNDER_OF',
  'HOSTS_EVENT',
  'MEMBER_OF',
  'OPPOSED_TO',
  'PARTNER_OF',
  'REGULATES_VIA',
]);

const properties = z.record(z.string(), z.unknown());
const nodeSchema = z.object({
  type: nodeType,
  label: z.string().trim().min(1),
  properties: properties.default({}),
});
const relationshipSchema = z.object({
  subject: z.string().trim().min(1),
  subject_type: nodeType,
  predicate,
  object: z.string().trim().min(1),
  object_type: nodeType,
  confidence: z.number().min(0).max(1),
});

const graphSchema = z.object({
  graph_nodes: z.array(nodeSchema).min(1),
  graph_relationships: z.array(relationshipSchema).min(1),
});

export type GraphNode = {
  id: string;
  type: string;
  label: string;
  properties: Record<string, unknown>;
};

export type GraphRelationship = {
  id: string;
  sourceId: string;
  targetId: string;
  source: string;
  predicate: string;
  target: string;
  confidence: number;
  repositoryPath: string;
  provenance: Record<string, unknown>;
};

export type GraphRow = {
  source_key: string;
  source: string;
  source_type: string;
  target_key: string;
  target: string;
  target_type: string;
  predicate: string;
  confidence: number | string;
  repository_path: string;
  provenance: Record<string, unknown>;
};

function publicProvenance(value: Record<string, unknown> | null, repositoryPath: string) {
  const { source, heading_path, line_start, line_end } = value ?? {};
  return {
    repository_path: repositoryPath,
    ...(typeof source === 'string' && ['frontmatter', 'frontmatter.graph_relationships'].includes(source) ? { source } : {}),
    ...(typeof heading_path === 'string' && heading_path.trim() ? { heading_path } : {}),
    ...(typeof line_start === 'number' && Number.isInteger(line_start) && line_start > 0 &&
      typeof line_end === 'number' && Number.isInteger(line_end) && line_end >= line_start ? { line_start, line_end } : {}),
  };
}

export function buildInstitutionalGraph(frontmatter: unknown, rows: GraphRow[]) {
  const canon = graphSchema.parse(frontmatter);
  const nodes = canon.graph_nodes.map(node => ({ ...node, id: graphNodeId(node.type, node.label) }));
  const present = new Set(nodes.map(node => node.id));
  if (present.size !== nodes.length) throw new Error('Duplicate institutional node identity');

  const expected = new Set(canon.graph_relationships.map(edge => {
    const source = graphNodeId(edge.subject_type, edge.subject);
    const target = graphNodeId(edge.object_type, edge.object);
    if (!present.has(source) || !present.has(target)) throw new Error('Institutional relationship has an unknown endpoint');
    return graphEdgeId(source, edge.predicate, target);
  }));
  if (expected.size !== canon.graph_relationships.length) throw new Error('Duplicate institutional relationship');

  const relationships: GraphRelationship[] = [];
  const metadataNodes = new Map<string, GraphNode>();
  const metadataRelationships: GraphRelationship[] = [];

  for (const row of rows) {
    const edge = {
      id: graphEdgeId(row.source_key, row.predicate, row.target_key),
      sourceId: row.source_key,
      targetId: row.target_key,
      source: row.source,
      predicate: row.predicate,
      target: row.target,
      confidence: Number(row.confidence),
      repositoryPath: row.repository_path,
      provenance: publicProvenance(row.provenance, row.repository_path),
    };

    if (!Number.isFinite(edge.confidence) || edge.confidence < 0 || edge.confidence > 1) {
      throw new Error('Stored graph confidence is out of range');
    }
    if (edge.repositoryPath !== institutionalSourcePath) throw new Error('Unexpected institutional graph source');

    if (row.provenance?.source === 'frontmatter.graph_relationships') {
      if (!expected.delete(edge.id)) throw new Error('Unexpected stored institutional relationship');
      relationships.push(edge);
      continue;
    }

    metadataNodes.set(edge.sourceId, { id: edge.sourceId, type: row.source_type, label: edge.source, properties: {} });
    metadataNodes.set(edge.targetId, { id: edge.targetId, type: row.target_type, label: edge.target, properties: {} });
    metadataRelationships.push(edge);
  }

  if (expected.size) throw new Error('Institutional graph is missing stored relationships');
  return {
    nodes,
    relationships,
    metadata: { nodes: [...metadataNodes.values()], relationships: metadataRelationships },
  };
}

export type InstitutionalGraph = ReturnType<typeof buildInstitutionalGraph>;
