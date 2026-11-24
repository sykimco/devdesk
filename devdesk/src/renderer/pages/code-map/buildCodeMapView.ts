import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { CodeEdge, CodeNode, NodeType } from "../../shared/types/models";
import { findImpactedNodeIds } from "./findImpactedNodeIds";

export type CodeMapMode = "modules" | "module" | "focus" | "all";
export type GraphNode = CodeNode & {
  kind: "file" | "module";
  fileCount?: number;
};

const FOCUS_LIMIT = 14;
const IMPACT_LIMIT = 20;
const MODULE_LIMIT = 18;
const modulePath = (filePath: string, depth = 4) => {
  const parts = filePath.split("/");
  return parts.slice(0, Math.min(depth, parts.length - 1)).join("/") || ".";
};
export const moduleIdFor = (filePath: string, depth = 4) =>
  `module:${modulePath(filePath, depth)}`;

export function buildCodeMapView(
  snapshot: CodeMapSnapshot,
  mode: CodeMapMode,
  selectedId: string | null,
  activeModuleId: string | null,
  typeFilter: NodeType | "all",
  showImpact: boolean,
): { nodes: GraphNode[]; edges: CodeEdge[]; hiddenCount: number } {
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
    const depth =
      [4, 3, 2, 1, 0].find(
        (candidate) =>
          new Set(filtered.map((node) => moduleIdFor(node.path, candidate)))
            .size <= 16,
      ) ?? 0;
    const groups = new Map<string, CodeNode[]>();
    for (const node of filtered) {
      const id = moduleIdFor(node.path, depth);
      const files = groups.get(id) ?? [];
      files.push(node);
      groups.set(id, files);
    }
    const nodes: GraphNode[] = [...groups].map(([id, files]) => ({
      id,
      name: id.slice("module:".length).split("/").at(-1) ?? ".",
      path: id.slice("module:".length),
      type: "class",
      kind: "module",
      fileCount: files.length,
      x: 0,
      y: 0,
    }));
    const modulesByFile = new Map(
      filtered.map((node) => [node.id, moduleIdFor(node.path, depth)]),
    );
    const seen = new Set<string>();
    const edges = relations.flatMap((edge) => {
      const source = modulesByFile.get(edge.source)!;
      const target = modulesByFile.get(edge.target)!;
      const key = `${source}\0${target}`;
      if (source === target || seen.has(key)) return [];
      seen.add(key);
      return [{ source, target, relation: "import" as const }];
    });
    return { nodes, edges, hiddenCount: 0 };
  }

  let visible = filtered;
  if (mode === "module") {
    const prefix = activeModuleId?.slice("module:".length);
    visible = filtered.filter(
      (node) =>
        prefix === "." || Boolean(prefix && node.path.startsWith(`${prefix}/`)),
    );
  } else if (mode === "focus") {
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
    mode === "focus"
      ? showImpact
        ? IMPACT_LIMIT
        : FOCUS_LIMIT
      : mode === "module"
        ? MODULE_LIMIT
        : Infinity;
  const hiddenCount = Math.max(0, visible.length - limit);
  if (Number.isFinite(limit)) visible = visible.slice(0, limit);
  const visibleIds = new Set(visible.map((node) => node.id));
  return {
    nodes: visible.map((node) => ({ ...node, kind: "file" as const })),
    edges: relations.filter(
      (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
    ),
    hiddenCount,
  };
}
