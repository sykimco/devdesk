import type { CodeEdge, CodeNode } from "../../shared/types/models";
import type { GraphEdge, GraphNode, GraphView } from "./buildCodeMapView";

/** 한 화면에 그리는 하위 항목 수 상한. 넘으면 관계가 많은 순서로 남긴다. */
export const FOLDER_LEVEL_LIMIT = 12;

export type FolderCrumb = { label: string; path: string };

/** 이 폴더 안에서는 이어진 선이 없는 파일과 그 까닭 */
export type UnlinkedFile = { id: string; name: string; reason: string };

export type FolderLevel = {
  /** 실제로 보여주는 폴더. 하위 폴더가 하나뿐인 단계는 건너뛴다. "" 은 프로젝트 루트 */
  folder: string;
  crumbs: FolderCrumb[];
  view: GraphView;
  /** 문제(규칙 위반, 순환)가 들어 있는 폴더 사이 선. `${source}->${target}` */
  issueEdgeKeys: Set<string>;
  /** 그래프에 상자로 그리지 않고 아래에 이름만 적는 파일 */
  unlinked: UnlinkedFile[];
};

/** 파일은 읽지만 import 관계는 아직 읽지 못하는 언어 */
const UNREAD_LANGUAGE = /\.(?:kt|go|rs|cs)$/i;

export const folderNodeId = (folder: string) => `module:${folder}`;
const prefixOf = (folder: string) => (folder ? `${folder}/` : "");

/**
 * 건너뛴 단계가 길면 처음과 끝만 남긴다. main/java/com/shop → main/…/shop
 * 끝만 남기면 test/…/shop 과 main/…/shop 이 같은 이름이 된다.
 */
export function shortFolderLabel(relative: string): string {
  const segments = relative.split("/");
  return segments.length > 2 ? `${segments[0]}/…/${segments.at(-1)}` : relative;
}

/** 폴더 바로 아래의 폴더 이름과 파일 */
function children(nodes: CodeNode[], folder: string) {
  const prefix = prefixOf(folder);
  const folders = new Set<string>();
  const files: CodeNode[] = [];
  for (const node of nodes) {
    if (!node.path.startsWith(prefix)) continue;
    const rest = node.path.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash < 0) files.push(node);
    else folders.add(prefix + rest.slice(0, slash));
  }
  return { folders: [...folders].sort(), files };
}

/**
 * 파일 없이 하위 폴더 하나만 있는 단계는 내려간다.
 * Java 의 src/main/java/com/회사 처럼 의미 없는 단계를 한 번에 건너뛰기 위함이다.
 */
export function resolveFolder(nodes: CodeNode[], folder: string): string {
  let current = folder;
  for (;;) {
    const { folders, files } = children(nodes, current);
    if (files.length > 0 || folders.length !== 1) return current;
    current = folders[0];
  }
}

/** 루트부터 지금 폴더까지 실제로 멈추는 단계만 경로로 만든다. */
export function folderCrumbs(nodes: CodeNode[], folder: string): FolderCrumb[] {
  const crumbs: FolderCrumb[] = [];
  let current = resolveFolder(nodes, "");
  crumbs.push({ label: current ? current : "전체", path: current });
  while (current !== folder && folder.startsWith(prefixOf(current))) {
    const rest = folder.slice(prefixOf(current).length);
    const next = resolveFolder(nodes, prefixOf(current) + rest.split("/")[0]);
    crumbs.push({ label: next.slice(prefixOf(current).length), path: next });
    current = next;
  }
  return crumbs;
}

/** 선이 없는 까닭. 못 읽은 것과 정말 안 쓰는 것을 같은 말로 적지 않는다. */
function unlinkedReason(
  file: CodeNode & { entryReason?: string },
  edges: CodeEdge[],
  unusedFileIds: ReadonlySet<string>,
): string {
  if (UNREAD_LANGUAGE.test(file.path)) return "관계를 읽지 못하는 언어";
  if (edges.some((edge) => edge.target === file.id)) return "폴더 밖에서 사용";
  if (unusedFileIds.has(file.id)) return "고립 파일";
  if (file.entryReason) return file.entryReason;
  if (edges.some((edge) => edge.source === file.id)) return "폴더 밖 파일을 사용";
  return "연결 없음";
}

export function buildFolderLevel(
  nodes: (CodeNode & { entryReason?: string })[],
  edges: CodeEdge[],
  requestedFolder: string,
  cycleFileIds: ReadonlySet<string> = new Set(),
  issueEdgeKeys: ReadonlySet<string> = new Set(),
  unusedFileIds: ReadonlySet<string> = new Set(),
  limit = FOLDER_LEVEL_LIMIT,
): FolderLevel {
  const folder = resolveFolder(nodes, requestedFolder);
  const prefix = prefixOf(folder);
  const { folders, files } = children(nodes, folder);

  // 파일 하나가 이 단계에서 어느 노드로 보이는지. 바깥 파일은 null
  const keyOf = new Map<string, string>();
  const itemNodes: GraphNode[] = [];
  for (const child of folders) {
    const target = resolveFolder(nodes, child);
    const id = folderNodeId(target);
    const inside = nodes.filter((node) => node.path.startsWith(`${child}/`));
    for (const node of inside) keyOf.set(node.id, id);
    itemNodes.push({
      id,
      name: shortFolderLabel(target.slice(prefix.length)),
      path: target,
      type: "class",
      x: 0,
      y: 0,
      kind: "module",
      fileCount: inside.length,
      hasIssue: inside.some((node) => cycleFileIds.has(node.id)),
      hasUnused: inside.some((node) => unusedFileIds.has(node.id)),
    });
  }
  for (const file of files) {
    keyOf.set(file.id, file.id);
    itemNodes.push({
      ...file,
      kind: "file",
      hasIssue: cycleFileIds.has(file.id),
      hasUnused: unusedFileIds.has(file.id),
    });
  }

  const aggregated = new Map<string, GraphEdge & { allType: boolean; issue: boolean }>();
  for (const edge of edges) {
    const source = keyOf.get(edge.source);
    const target = keyOf.get(edge.target);
    if (!source || !target || source === target) continue;
    const key = `${source}->${target}`;
    const issue = issueEdgeKeys.has(`${edge.source}->${edge.target}`);
    const existing = aggregated.get(key);
    if (existing) {
      existing.count += 1;
      existing.allType &&= edge.relation === "type";
      existing.issue ||= issue;
    } else
      aggregated.set(key, {
        source,
        target,
        relation: edge.relation,
        count: 1,
        allType: edge.relation === "type",
        issue,
      });
  }

  // 상한을 넘으면 관계가 많은 항목부터 남긴다.
  const degree = new Map<string, number>();
  for (const edge of aggregated.values()) {
    degree.set(edge.source, (degree.get(edge.source) ?? 0) + edge.count);
    degree.set(edge.target, (degree.get(edge.target) ?? 0) + edge.count);
  }
  // 이어진 선이 없는 파일은 상자로 그려도 알려주는 게 없다. 폴더는 들어가는 입구라 남긴다.
  const isUnlinked = (node: GraphNode) => node.kind === "file" && !degree.has(node.id);
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const unlinked = itemNodes.filter(isUnlinked).map((node) => ({
    id: node.id,
    name: node.name,
    reason: unlinkedReason(nodeById.get(node.id) ?? node, edges, unusedFileIds),
  }));
  const ranked = itemNodes.filter((node) => !isUnlinked(node)).sort(
    (a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.path.localeCompare(b.path),
  );
  const visible = ranked.slice(0, limit);
  const visibleIds = new Set(visible.map((node) => node.id));
  const keptEdges = [...aggregated.values()].filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );

  return {
    folder,
    crumbs: folderCrumbs(nodes, folder),
    view: {
      nodes: visible.sort((a, b) =>
        a.kind === b.kind ? a.path.localeCompare(b.path) : a.kind === "module" ? -1 : 1,
      ),
      edges: keptEdges.map((edge) => ({
        source: edge.source,
        target: edge.target,
        count: edge.count,
        // 모두 타입만이면 점선, 하나라도 실제로 쓰면 실선
        relation: edge.allType ? "type" : edge.relation === "type" ? "import" : edge.relation,
      })),
      hiddenCount: ranked.length - visible.length,
      representativeByFile: new Map(
        [...keyOf].filter(([, id]) => visibleIds.has(id)),
      ),
    },
    unlinked,
    issueEdgeKeys: new Set(
      keptEdges.filter((edge) => edge.issue).map((edge) => `${edge.source}->${edge.target}`),
    ),
  };
}

