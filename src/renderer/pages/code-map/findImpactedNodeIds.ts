import type { CodeEdge } from '../../shared/types/models';

export function findImpactedNodeIds(startId: string, edges: CodeEdge[]): string[] {
  const visited = new Set<string>();
  const queue = [startId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const edge of edges) {
      if (edge.target === current && !visited.has(edge.source)) {
        visited.add(edge.source);
        queue.push(edge.source);
      }
    }
  }
  return [...visited];
}
