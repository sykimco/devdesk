import { useState, type FormEvent } from "react";
import type { CodeMapSnapshot } from "../../../shared/types/codeMap";
import styles from "../CodeMapPage.module.css";

type Props = { snapshot: CodeMapSnapshot; onOpenFile: (id: string) => void };

export function CodeMapSearch({ snapshot, onOpenFile }: Props) {
  const [query, setQuery] = useState("");
  const findFile = (event: FormEvent) => {
    event.preventDefault();
    const wanted = query.trim().toLowerCase();
    if (!wanted) return;
    const match =
      snapshot.nodes.find((node) => node.path.toLowerCase() === wanted) ??
      snapshot.nodes.find((node) => node.path.toLowerCase().endsWith(wanted)) ??
      snapshot.nodes.find((node) => node.path.toLowerCase().includes(wanted));
    if (match) {
      onOpenFile(match.id);
      setQuery("");
    }
  };

  return (
    <div className={styles.searchRow}>
      {snapshot.partial && (
        <span className={styles.headerNote}>
          일부 파일은 크기나 접근 제한으로 읽지 못했어요
        </span>
      )}
      <form className={styles.findForm} onSubmit={findFile}>
        <input
          list="code-map-files"
          className={styles.input}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="파일 찾기"
          aria-label="영향 범위를 볼 파일 찾기"
        />
        <datalist id="code-map-files">
          {snapshot.nodes.map((node) => (
            <option key={node.id} value={node.path} />
          ))}
        </datalist>
      </form>
    </div>
  );
}
