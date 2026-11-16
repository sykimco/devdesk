import { DATA_FILES, FILE_REFERENCES } from "../mockDataMap";
import styles from "../DataMapPage.module.css";

type Props = { selectedId: string };

function DataFileDetails({ selectedId }: Props) {
  const file =
    DATA_FILES.find((item) => item.id === selectedId) ?? DATA_FILES[0];
  const outgoing = FILE_REFERENCES.filter(
    (reference) => reference.source === file.id,
  );
  const incoming = FILE_REFERENCES.filter(
    (reference) => reference.target === file.id,
  );
  const sample = JSON.stringify(file.sample, null, 2);
  return (
    <aside className={styles.panel}>
      <h3 className={styles.panelTitle}>
        <span className={styles.icon}>▤</span> 선택한 파일 상세 정보
      </h3>
      <div className={styles.detailHeading}>
        <span className={styles.fileGlyph}>▤</span>
        <strong>{file.name}</strong>
        <small>{file.count}개 데이터</small>
      </div>
      <div className={styles.detailTable}>
        <div>
          <span>파일명</span>
          <b>{file.name}</b>
        </div>
        <div>
          <span>데이터 수</span>
          <b>{file.count}</b>
        </div>
        <div>
          <span>주요 키</span>
          <b>{Object.keys(file.sample)[0]}</b>
        </div>
        <div className={styles.detailSection}>
          <strong>참조하는 파일</strong>
          <b>{outgoing.length}개</b>
        </div>
        {outgoing.map((reference) => (
          <div key={reference.target}>
            <span>
              {DATA_FILES.find((item) => item.id === reference.target)?.name}
            </span>
            <b>{reference.fields}</b>
          </div>
        ))}
        <div className={styles.detailSection}>
          <strong>참조되는 파일</strong>
          <b>{incoming.length}개</b>
        </div>
        {incoming.map((reference) => (
          <div key={reference.source}>
            <span>
              {DATA_FILES.find((item) => item.id === reference.source)?.name}
            </span>
            <b>{reference.fields}</b>
          </div>
        ))}
      </div>
      <div className={styles.sampleHeader}>
        <strong>⌘ 샘플 데이터</strong>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(sample);
          }}
          aria-label="샘플 데이터 복사"
        >
          ⧉
        </button>
      </div>
      <pre className={styles.sampleCode}>
        <code>{sample}</code>
      </pre>
    </aside>
  );
}

export default DataFileDetails;
