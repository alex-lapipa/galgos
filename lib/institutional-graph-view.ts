import { graphEdgeId, graphNodeId } from './graph-identity';
import type { InstitutionalGraph } from './institutional-graph';
import { institutionalEdges, institutionalNodes, type InstitutionalEdge, type InstitutionalNode } from './institutional-map';

type ViewNode = InstitutionalNode & { legacyId?: string };
type ViewEdge = InstitutionalEdge & { legacyId?: string; provenance?: Record<string, unknown> };

export type GraphSelection =
  | { kind: 'node'; node: ViewNode }
  | { kind: 'edge'; edge: ViewEdge };

export type GraphView = { nodes: ViewNode[]; edges: ViewEdge[] };

function storedType(n: InstitutionalNode) {
  return ['LAW', 'EVENT', 'POLICY'].includes(n.type) ? n.type.toLowerCase() : 'organization';
}

const fallbackNodes = institutionalNodes.map(n => ({
  ...n, id: graphNodeId(storedType(n), n.label), legacyId: n.id,
}));
const byLegacyId = new Map(fallbackNodes.map(n => [n.legacyId, n]));
const fallbackEdges = institutionalEdges.map(e => {
  const source = byLegacyId.get(e.source)!.id;
  const target = byLegacyId.get(e.target)!.id;
  return { ...e, id: graphEdgeId(source, e.predicate, target), source, target, legacyId: e.id };
});
const nodeLayout = new Map(fallbackNodes.map(n => [n.id, n]));
const edgeAliases = new Map(fallbackEdges.map(e => [e.id, e.legacyId]));

export function institutionalGraphView(api: InstitutionalGraph | null): GraphView {
  if (!api) return { nodes: fallbackNodes, edges: fallbackEdges };
  const nodes = api.nodes.map((n, i) => {
    const layout = nodeLayout.get(n.id);
    return {
      id: n.id,
      legacyId: layout?.legacyId,
      label: n.label,
      type: String(n.properties.organization_type ?? n.type).toUpperCase(),
      stance: typeof n.properties.stance === 'string' ? n.properties.stance : layout?.stance,
      properties: n.properties,
      x: layout?.x ?? 16 + (i % 5) * 17,
      y: layout?.y ?? Math.min(93, 18 + Math.floor(i / 5) * 13),
    };
  });
  const edges = api.relationships.map(e => ({
    ...e, source: e.sourceId, target: e.targetId, legacyId: edgeAliases.get(e.id),
  }));
  return { nodes, edges };
}

export function resolveGraphSelection(view: GraphView, nodeId?: string, edgeId?: string): GraphSelection | null {
  const node = nodeId && view.nodes.find(n => n.id === nodeId || n.legacyId === nodeId);
  if (node) return { kind: 'node', node };
  const edge = edgeId && view.edges.find(e => e.id === edgeId || e.legacyId === edgeId);
  return edge ? { kind: 'edge', edge } : null;
}

export function graphSelectionQuery(view: GraphView, selection: GraphSelection) {
  if (selection.kind === 'node') return selection.node.label;
  const { source, predicate, target } = selection.edge;
  return [view.nodes.find(n => n.id === source)?.label, predicate, view.nodes.find(n => n.id === target)?.label]
    .filter(Boolean).join(' ');
}

export type GraphViewProps = {
  locale: 'en' | 'es';
  graph: GraphView;
  live: boolean;
  selection: GraphSelection | null;
  select: (selection: GraphSelection | null) => void;
};
