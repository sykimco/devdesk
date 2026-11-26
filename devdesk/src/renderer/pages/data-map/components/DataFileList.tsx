import { useState } from "react";
import type {
  JsonFileStructure,
  JsonReference,
} from "../../../shared/types/dataMap";
import { DATA_FILE_STATUS_LABEL } from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  files: JsonFileStructure[];
  references: JsonReference[];
  connectedFileCount: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function DataFileList({
  files,
  references,
  connectedFileCount,
  selectedId,
  onSelect,
}: Props) {
  const [query, setQuery] = useState("");
  const shown = files.filter((file) =>
    file.id.toLowerCase().includes(query.toLowerCase()),
  );
  const byId = new Map(files.map((file) => [file.id, file]));
  return (
    <aside className={styles.sideColumn}>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> JSON 파일 목록{" "}
          <em>
            ({files.length}개 전체 · {connectedFileCount}개 연결)
          </em>
        </h3>
        <input
          className={styles.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="⌕  파일 검색..."
          aria-label="JSON 파일 검색"
        />
        <div className={styles.fileList}>
          {shown.map((file) => (
            <button
              key={file.id}
              className={selectedId === file.id ? styles.selectedFile : ""}
              onClick={() => onSelect(file.id)}
              title={file.id}
            >
              <span className={styles.fileGlyph}>▤</span>
              <span>{file.id}</span>
              <small>
                {file.status === "analyzed" || file.status === "partial"
                  ? file.itemCount === null
                    ? file.rootType
                    : `${file.itemCount}개`
                  : DATA_FILE_STATUS_LABEL[file.status]}
              </small>
            </button>
          ))}
          {shown.length === 0 && (
            <p className={styles.empty}>검색 결과가 없습니다.</p>
          )}
        </div>
      </section>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▱</span> 파일 관계 요약
        </h3>
        <div className={styles.summaryList}>
          {references
            .filter((reference) => reference.matchedCount > 0)
            .slice(0, 30)
            .map((reference) => (
              <button
                key={`${reference.sourceFileId}:${reference.sourceField}:${reference.targetFileId}`}
                onClick={() => onSelect(reference.sourceFileId)}
              >
                <span>
                  {byId.get(reference.sourceFileId)?.name} →{" "}
                  {byId.get(reference.targetFileId)?.name} ·{" "}
                  {reference.evidence === "verified" ? "검증" : "후보"}
                </span>
                <b>{reference.matchedCount}</b>
              </button>
            ))}
          {references.length === 0 && (
            <p className={styles.empty}>확인된 참조 관계가 없습니다.</p>
          )}
        </div>
      </section>
    </aside>
  );
}

export default DataFileList;
