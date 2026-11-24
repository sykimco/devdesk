import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { CodeEdge, CodeNode, NodeType } from "../../shared/types/models";
import { findImpactedNodeIds } from "./findImpactedNodeIds";
import { buildFolderOverview } from "./buildFolderOverview";

export type CodeMapMode = "modules" | "focus" | "all";
export type GraphNode = CodeNode & {
  kind: "file" | "module";
  fileCount?: number;
  expanded?: boolean;
  parentId?: string;
  width?: number;
  height?: number;
};
export type GraphEdge = CodeEdge & { count: number };
export type GraphView = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  hiddenCount: number;
  representativeByFile: Map<string, string>;
};

const FOCUS_LIMIT = 14;
const IMPACT_LIMIT = 20;
export function buildCodeMapView(
  snapshot: CodeMapSnapshot,
  mode: CodeMapMode,
  selectedId: string | null,
  typeFilter: NodeType | "all",
  showImpact: boolean,
  folderDepth = 3,
  expandedFolderIds: ReadonlySet<string> = new Set(),
): GraphView {
  const filtered = snapshot.nodes.filter(
    (node) =>
      typeFilter === "all" ||
      node.type === typeFilter ||
      node.id === selectedId,
  );
  const filteredIds = new Set(filtered.map((node) => node.id));
  const relations = snapshot.edges.filter(
    (edge) => filteredIds.has(edge.source) && filteredIds.has(edge.target),
  );

  if (mode === "modules") {
    return buildFolderOverview(
      filtered,
      relations,
      folderDepth,
      expandedFolderIds,
    );
  }

  let visible = filtered;
  if (mode === "focus") {
    const direct = new Set(
      relations
        .filter(
          (edge) => edge.source === selectedId || edge.target === selectedId,
        )
        .flatMap((edge) => [edge.source, edge.target]),
    );
    const impacted =
      showImpact && selectedId
        ? new Set(findImpactedNodeIds(selectedId, relations))
        : new Set<string>();
    const selected = filtered.filter((node) => node.id === selectedId);
    const directNodes = filtered
      .filter((node) => node.id !== selectedId && direct.has(node.id))
      .sort((a, b) => a.path.localeCompare(b.path));
    const indirectNodes = filtered
      .filter(
        (node) =>
          node.id !== selectedId &&
          !direct.has(node.id) &&
          impacted.has(node.id),
      )
      .sort((a, b) => a.path.localeCompare(b.path));
    visible = showImpact
      ? [
          ...selected,
          ...directNodes.slice(0, 9),
          ...indirectNodes,
          ...directNodes.slice(9),
        ]
      : [...selected, ...directNodes];
  }
  const limit =
    mode === "focus" ? (showImpact ? IMPACT_LIMIT : FOCUS_LIMIT) : Infinity;
  const hiddenCount = Math.max(0, visible.length - limit);
  if (Number.isFinite(limit)) visible = visible.slice(0, limit);
  const visibleIds = new Set(visible.map((node) => node.id));
  return {
    nodes: visible.map((node) => ({ ...node, kind: "file" as const })),
    edges: relations
      .filter(
        (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
      )
      .map((edge) => ({ ...edge, count: 1 })),
    hiddenCount,
    representativeByFile: new Map(visible.map((node) => [node.id, node.id])),
  };
}
