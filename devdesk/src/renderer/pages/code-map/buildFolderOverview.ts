import type { CodeEdge, CodeNode } from "../../shared/types/models";
import type { GraphEdge, GraphNode, GraphView } from "./buildCodeMapView";
import { layoutGrid, NODE_HEIGHT, NODE_WIDTH } from "./layoutCodeMap";

type Folder = {
  path: string;
  parentPath: string | null;
  children: Set<string>;
  files: CodeNode[];
  fileCount: number;
};

const folderId = (folderPath: string) => `module:${folderPath}`;
const folderName = (folderPath: string) => folderPath.split("/").at(-1) ?? ".";
const PADDING = 16;
const HEADER_HEIGHT = 42;
const GAP = 10;

function createFolderTree(files: CodeNode[]) {
  const folders = new Map<string, Folder>();
  const ensure = (folderPath: string, parentPath: string | null) => {
    if (!folders.has(folderPath)) {
      folders.set(folderPath, {
        path: folderPath,
        parentPath,
        children: new Set(),
        files: [],
        fileCount: 0,
      });
    }
    return folders.get(folderPath)!;
  };
  ensure(".", null);

  for (const file of files) {
    const directories = file.path.split("/").slice(0, -1);
    let parentPath = ".";
    folders.get(".")!.fileCount++;
    for (let index = 0; index < directories.length; index++) {
      const currentPath = directories.slice(0, index + 1).join("/");
      const folder = ensure(currentPath, parentPath);
      folder.fileCount++;
      folders.get(parentPath)!.children.add(currentPath);
      parentPath = currentPath;
    }
    folders.get(parentPath)!.files.push(file);
  }
  return folders;
}

export function buildFolderOverview(
  files: CodeNode[],
  imports: CodeEdge[],
  depth = 3,
  expandedFolderIds: ReadonlySet<string> = new Set(),
): GraphView {
  const folders = createFolderTree(files);
  const candidateRoots = new Set<string>();
  for (const file of files) {
    const parts = file.path.split("/").slice(0, -1);
    if (parts.length >= depth)
      candidateRoots.add(parts.slice(0, depth).join("/"));
  }
  const roots = new Set(
    [...candidateRoots].filter(
      (path) =>
        ![...candidateRoots].some(
          (other) => other !== path && path.startsWith(`${other}/`),
        ),
    ),
  );

  const nodes: GraphNode[] = [];
  const addFolder = (
    folderPath: string,
    parentId?: string,
    x = 0,
    y = 0,
  ): GraphNode => {
    const folder = folders.get(folderPath)!;
    const children = [...folder.children].sort((a, b) => a.localeCompare(b));
    const directFiles = [...folder.files].sort((a, b) =>
      a.path.localeCompare(b.path),
    );
    const expanded =
      expandedFolderIds.has(folderId(folderPath)) &&
      (children.length > 0 || directFiles.length > 0);
    const node: GraphNode = {
      id: folderId(folderPath),
      name: folderName(folderPath),
      path: folderPath,
      type: "class",
      kind: "module",
      fileCount: folder.fileCount,
      expanded,
      parentId,
      x,
      y,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    };
    nodes.push(node);
    if (!expanded) return node;

    const childNodes: GraphNode[] = [];
    const childrenWithKinds = [
      ...children.map((path) => ({ kind: "folder" as const, path })),
      ...directFiles.map((file) => ({ kind: "file" as const, file })),
    ];
    for (const child of childrenWithKinds) {
      if (child.kind === "folder") {
        childNodes.push(addFolder(child.path, node.id));
      } else {
        const fileNode: GraphNode = {
          ...child.file,
          kind: "file",
          parentId: node.id,
          x: 0,
          y: 0,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
        };
        nodes.push(fileNode);
        childNodes.push(fileNode);
      }
    }
    const columns = childNodes.length > 4 ? 3 : 2;
    const grid = layoutGrid(childNodes, columns, GAP, GAP);
    for (const child of childNodes) {
      const position = grid.positions.get(child.id)!;
      child.x = PADDING + position.x;
      child.y = HEADER_HEIGHT + PADDING + position.y;
    }
    node.width = Math.max(NODE_WIDTH, grid.width + PADDING * 2);
    node.height = Math.max(
      NODE_HEIGHT,
      grid.height + HEADER_HEIGHT + PADDING * 2,
    );
    return node;
  };

  for (const root of [...roots].sort((a, b) => a.localeCompare(b)))
    addFolder(root);
  for (const file of files) {
    if (file.path.split("/").length - 1 >= depth) continue;
    nodes.push({
      ...file,
      kind: "file",
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    });
  }

  const visibleIds = new Set(nodes.map((node) => node.id));
  const representativeByFile = new Map<string, string>();
  for (const file of files) {
    if (visibleIds.has(file.id)) {
      representativeByFile.set(file.id, file.id);
      continue;
    }
    const parts = file.path.split("/").slice(0, -1);
    for (let length = parts.length; length >= 0; length--) {
      const candidate = folderId(parts.slice(0, length).join("/") || ".");
      if (visibleIds.has(candidate)) {
        representativeByFile.set(file.id, candidate);
        break;
      }
    }
  }

  const aggregated = new Map<string, GraphEdge>();
  for (const edge of imports) {
    const source = representativeByFile.get(edge.source);
    const target = representativeByFile.get(edge.target);
    if (!source || !target || source === target) continue;
    const key = `${source}\0${target}`;
    const existing = aggregated.get(key);
    if (existing) existing.count++;
    else
      aggregated.set(key, {
        source,
        target,
        relation: edge.relation,
        count: 1,
      });
  }
  return {
    nodes,
    edges: [...aggregated.values()],
    hiddenCount: 0,
    representativeByFile,
  };
}
