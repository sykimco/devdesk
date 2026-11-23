import { useState } from "react";
import type { CodeNode } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";

type Props = {
  nodes: CodeNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function FileExplorer({ nodes, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const groups = [
    ...new Set(
      nodes.map((node) =>
        node.path.includes("/")
          ? node.path.slice(0, node.path.lastIndexOf("/"))
          : ".",
      ),
    ),
  ].sort();
  const toggle = (group: string) =>
    setCollapsed((items) =>
      items.includes(group)
        ? items.filter((item) => item !== group)
        : [...items, group],
    );
  return (
    <aside className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>
          <span className={styles.blueIcon}>▤</span> 파일 탐색기
        </h2>
        <span className={styles.muted}>⟳　⛶</span>
      </div>
      <input
        className={styles.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="⌕  파일 또는 폴더 검색..."
        aria-label="파일 검색"
      />
      <div className={styles.tree}>
        <div className={styles.treeRoot}>
          ⌄　▱ 프로젝트 <small>{nodes.length}</small>
        </div>
        {groups.map((group) => {
          const items = nodes.filter(
            (node) =>
              (node.path.includes("/")
                ? node.path.slice(0, node.path.lastIndexOf("/"))
                : ".") === group &&
              node.path.toLowerCase().includes(query.toLowerCase()),
          );
          if (!items.length) return null;
          return (
            <div key={group}>
              <button className={styles.folder} onClick={() => toggle(group)}>
                {collapsed.includes(group) ? "›" : "⌄"}　▱ {group}{" "}
                <small>{items.length}</small>
              </button>
              {!collapsed.includes(group) &&
                items.map((node) => (
                  <button
                    key={node.id}
                    onClick={() => onSelect(node.id)}
                    className={`${styles.file} ${selectedId === node.id ? styles.selectedFile : ""}`}
                  >
                    ▤　{node.name}
                    <small>{node.type}</small>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
      <p className={styles.explorerFoot}>총 {nodes.length}개 소스 파일</p>
    </aside>
  );
}

export default FileExplorer;
