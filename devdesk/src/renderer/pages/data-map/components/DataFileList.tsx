import { useState } from "react";
import { DATA_FILES, FILE_REFERENCES } from "../mockDataMap";
import styles from "../DataMapPage.module.css";

type Props = { selectedId: string; onSelect: (id: string) => void };

function DataFileList({ selectedId, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const files = DATA_FILES.filter((file) =>
    file.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <aside className={styles.sideColumn}>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> JSON 파일 목록{" "}
          <em>({DATA_FILES.length})</em>
        </h3>
        <input
          className={styles.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="⌕  파일 검색..."
          aria-label="JSON 파일 검색"
        />
        <div className={styles.fileList}>
          {files.map((file) => (
            <button
              key={file.id}
              className={selectedId === file.id ? styles.selectedFile : ""}
              onClick={() => onSelect(file.id)}
            >
              <span className={styles.fileGlyph}>▤</span>
              <span>{file.name}</span>
              <small>{file.count}개</small>
            </button>
          ))}
          {files.length === 0 && (
            <p className={styles.empty}>검색 결과가 없습니다.</p>
          )}
        </div>
      </section>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▱</span> 파일 관계 요약
        </h3>
        <div className={styles.summaryList}>
          {FILE_REFERENCES.map((reference) => (
            <button
              key={`${reference.source}-${reference.target}`}
              onClick={() => onSelect(reference.source)}
            >
              <span>
                {DATA_FILES.find((file) => file.id === reference.source)?.name}
                　→　
                {DATA_FILES.find((file) => file.id === reference.target)?.name}
              </span>
              <b>{reference.count}</b>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}

export default DataFileList;
