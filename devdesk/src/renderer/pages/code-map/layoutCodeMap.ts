import dagre from "@dagrejs/dagre";
import type { CodeEdge, CodeNode } from "../../shared/types/models";

export const NODE_WIDTH = 180;
export const NODE_HEIGHT = 58;

export function layoutCodeMap(
  nodes: (CodeNode & { width?: number; height?: number })[],
  edges: CodeEdge[],
) {
  const graph = new dagre.graphlib.Graph();
  graph.setGraph({
    rankdir: "LR",
    nodesep: 36,
    ranksep: 90,
    marginx: 28,
    marginy: 28,
  });
  graph.setDefaultEdgeLabel(() => ({}));

  for (const node of nodes)
    graph.setNode(node.id, {
      width: node.width ?? NODE_WIDTH,
      height: node.height ?? NODE_HEIGHT,
    });
  for (const edge of edges) graph.setEdge(edge.source, edge.target);

  dagre.layout(graph);
  return new Map(
    nodes.map((node) => {
      const position = graph.node(node.id);
      return [
        node.id,
        {
          x: position.x - (node.width ?? NODE_WIDTH) / 2,
          y: position.y - (node.height ?? NODE_HEIGHT) / 2,
        },
      ] as const;
    }),
  );
}
