import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { GraphView } from "./buildCodeMapView";
import { issueNodeIds, type HealthIssue } from "./healthChecks";

const ISSUE_GRAPH_LIMIT = 12;

/** 선택한 검사 결과에 속한 파일만 그래프로 표시한다. */
export function issueGraph(
  snapshot: CodeMapSnapshot,
  issues: HealthIssue[],
): GraphView {
  const ids = [...new Set(issues.flatMap(issueNodeIds))].sort();
  const visibleIds = new Set(ids.slice(0, ISSUE_GRAPH_LIMIT));
  const nodes = snapshot.nodes
    .filter((node) => visibleIds.has(node.id))
    .map((node) => ({ ...node, kind: "file" as const }));

  return {
    nodes,
    edges: snapshot.edges
      .filter(
        (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
      )
      .map((edge) => ({ ...edge, count: 1 })),
    hiddenCount: Math.max(0, ids.length - ISSUE_GRAPH_LIMIT),
    representativeByFile: new Map(nodes.map((node) => [node.id, node.id])),
  };
}
