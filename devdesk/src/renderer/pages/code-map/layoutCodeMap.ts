import dagre from "@dagrejs/dagre";
import type { CodeEdge, CodeNode } from "../../shared/types/models";

export const NODE_WIDTH = 180;
export const NODE_HEIGHT = 58;

type SizedNode = { id: string; width?: number; height?: number };

export function layoutGrid(
  nodes: SizedNode[],
  columns: number,
  columnGap: number,
  rowGap: number,
) {
  const columnWidths = Array.from({ length: columns }, () => 0);
  const rowHeights: number[] = [];
  nodes.forEach((node, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    columnWidths[column] = Math.max(
      columnWidths[column],
      node.width ?? NODE_WIDTH,
    );
    rowHeights[row] = Math.max(
      rowHeights[row] ?? 0,
      node.height ?? NODE_HEIGHT,
    );
  });
  const positions = new Map<string, { x: number; y: number }>();
  nodes.forEach((node, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    positions.set(node.id, {
      x:
        columnWidths.slice(0, column).reduce((sum, width) => sum + width, 0) +
        column * columnGap,
      y:
        rowHeights.slice(0, row).reduce((sum, height) => sum + height, 0) +
        row * rowGap,
    });
  });
  return {
    positions,
    width:
      columnWidths.reduce((sum, width) => sum + width, 0) +
      Math.max(0, Math.min(columns, nodes.length) - 1) * columnGap,
    height:
      rowHeights.reduce((sum, height) => sum + height, 0) +
      Math.max(0, rowHeights.length - 1) * rowGap,
  };
}

export function layoutCodeMap(
  nodes: (CodeNode & { width?: number; height?: number })[],
  edges: CodeEdge[],
) {
  if (edges.length === 0) {
    const columns = nodes.length > 4 ? 3 : 2;
    const grid = layoutGrid(nodes, columns, 90, 36);
    return new Map(
      nodes.map((node) => {
        const position = grid.positions.get(node.id)!;
        return [node.id, { x: position.x + 28, y: position.y + 28 }] as const;
      }),
    );
  }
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
