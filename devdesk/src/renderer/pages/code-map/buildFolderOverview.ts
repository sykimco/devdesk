import type {
  CodeNode,
  CodeEdge,
} from "../../shared/types/models";

import type { GraphNode } from "./buildCodeMapView";

export function buildFolderOverview(
  files: CodeNode[],
  imports: CodeEdge[],
  depth = 3,
) {
  // 각 파일이 어느 폴더에 속하는지 기록
  const folderByFile = new Map<string, string>();

  // 폴더별 파일 개수
  const folderCounts = new Map<string, number>();

  for (const file of files) {
    const directories = file.path
      .split("/")
      .slice(0, -1);

    const folder =
      directories.slice(0, depth).join("/") || ".";

    const folderId = `module:${folder}`;

    folderByFile.set(file.id, folderId);

    folderCounts.set(
      folder,
      (folderCounts.get(folder) ?? 0) + 1,
    );
  }

  // 폴더를 그래프 노드로 변환
  const nodes: GraphNode[] = [...folderCounts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([folder, count]) => ({
      id: `module:${folder}`,
      name: folder,
      path: folder,
      type: "class",
      kind: "module",
      fileCount: count,
      x: 0,
      y: 0,
    }));

  // 파일 간 관계를 폴더 간 관계로 변환
  const edges: CodeEdge[] = [];
  const seen = new Set<string>();

  for (const edge of imports) {
    const source = folderByFile.get(edge.source);
    const target = folderByFile.get(edge.target);

    // 분석되지 않았거나 같은 폴더에 속한 경우 제외
    if (!source || !target || source === target) {
      continue;
    }

    const key = `${source}\0${target}`;

    // 동일한 방향의 폴더 연결선은 하나만 생성
    if (seen.has(key)) continue;

    seen.add(key);

    edges.push({
      source,
      target,
      relation: "import",
    });
  }

  return {
    nodes,
    edges,
    hiddenCount: 0,
  };
}
