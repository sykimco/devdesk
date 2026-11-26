import { useMemo, useState } from "react";
import type { CodeNode } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";

type Folder = {
  name: string;
  path: string;
  folders: Folder[];
  files: CodeNode[];
};

type Props = {
  nodes: CodeNode[];
  selectedId: string | null;
  expandedFolderIds: ReadonlySet<string>;
  onToggleFolder: (id: string) => void;
  onSelect: (id: string) => void;
};

function buildTree(nodes: CodeNode[]): Folder {
  const root: Folder = { name: "프로젝트", path: "", folders: [], files: [] };
  const folders = new Map<string, Folder>([["", root]]);
  for (const file of nodes) {
    let parent = root;
    const parts = file.path.split("/").slice(0, -1);
    for (const part of parts) {
      const path = parent.path ? `${parent.path}/${part}` : part;
      let folder = folders.get(path);
      if (!folder) {
        folder = { name: part, path, folders: [], files: [] };
        folders.set(path, folder);
        parent.folders.push(folder);
      }
      parent = folder;
    }
    parent.files.push(file);
  }
  for (const folder of folders.values()) {
    folder.folders.sort((a, b) => a.name.localeCompare(b.name));
    folder.files.sort((a, b) => a.name.localeCompare(b.name));
  }
  return root;
}

function FileExplorer({
  nodes,
  selectedId,
  expandedFolderIds,
  onToggleFolder,
  onSelect,
}: Props) {
  const [query, setQuery] = useState("");
  const root = useMemo(() => buildTree(nodes), [nodes]);
  const search = query.trim().toLocaleLowerCase();

  const renderFolder = (
    folder: Folder,
    depth: number,
    parentMatches = false,
  ) => {
    const folderMatches =
      parentMatches || folder.name.toLocaleLowerCase().includes(search);
    const matchingFolders = folder.folders
      .map((child) => renderFolder(child, depth + 1, folderMatches))
      .filter((child) => child !== null);
    const matchingFiles = folder.files.filter(
      (file) => folderMatches || file.name.toLocaleLowerCase().includes(search),
    );
    if (
      search &&
      !folderMatches &&
      !matchingFolders.length &&
      !matchingFiles.length
    )
      return null;

    const id = `module:${folder.path}`;
    const expanded =
      folder.path === "" || Boolean(search) || expandedFolderIds.has(id);
    return (
      <div key={folder.path}>
        <button
          type="button"
          className={styles.folder}
          style={{ paddingLeft: 10 + depth * 15 }}
          aria-expanded={expanded}
          onClick={() => {
            if (folder.path && !search) onToggleFolder(id);
          }}
          title={folder.path}
        >
          <span className={styles.chevron}>{expanded ? "⌄" : "›"}</span>
          <span aria-hidden="true">▱</span>
          <span className={styles.treeName}>{folder.name}</span>
        </button>
        {expanded && (
          <div>
            {matchingFolders}
            {matchingFiles.map((file) => (
              <button
                type="button"
                key={file.id}
                className={`${styles.file} ${selectedId === file.id ? styles.selectedFile : ""}`}
                style={{ paddingLeft: 25 + depth * 15 }}
                onClick={() => onSelect(file.id)}
                title={file.path}
              >
                <span aria-hidden="true">▤</span>
                <span className={styles.treeName}>{file.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className={styles.explorer} aria-label="파일 탐색기">
      <h2 className={styles.panelTitle}>파일 탐색기</h2>
      <input
        className={styles.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="파일 또는 폴더 검색"
        aria-label="파일 또는 폴더 검색"
      />
      <div className={styles.tree}>{renderFolder(root, 0)}</div>
      <p className={styles.explorerFoot}>총 {nodes.length}개 소스 파일</p>
    </aside>
  );
}

export default FileExplorer;
