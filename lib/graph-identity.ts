export function normalizeGraphLabel(label: string) {
  return label.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
}

export function graphNodeId(type: string, label: string) {
  return `${type}:${normalizeGraphLabel(label)}`;
}

export function graphEdgeId(sourceId: string, predicate: string, targetId: string) {
  return [sourceId, predicate, targetId].map(encodeURIComponent).join('|');
}
