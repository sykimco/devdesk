import type {
  JsonFileStructure,
  JsonReference,
  JsonReferenceIssue,
} from "../../../shared/types/dataMap";
import {
  DATA_FILE_STATUS_LABEL,
  REFERENCE_VALIDATION_LABEL,
} from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  files: JsonFileStructure[];
  references: JsonReference[];
  issues: JsonReferenceIssue[];
  selectedId: string | null;
};

function DataFileDetails({ files, references, issues, selectedId }: Props) {
  const file = files.find((item) => item.id === selectedId);
  if (!file)
    return <aside className={styles.panel}>JSON 파일을 선택하세요.</aside>;
  const outgoing = references.filter(
    (reference) => reference.sourceFileId === file.id,
  );
  const incoming = references.filter(
    (reference) => reference.targetFileId === file.id,
  );
  const fileIssues = issues.filter((issue) => issue.sourceFileId === file.id);
  const sample =
    file.preview === null ? "" : JSON.stringify(file.preview, null, 2);
  return (
    <aside className={styles.panel}>
      <h3 className={styles.panelTitle}>
        <span className={styles.icon}>▤</span> 선택한 파일 상세 정보
      </h3>
      <div className={styles.detailHeading}>
        <span className={styles.fileGlyph}>▤</span>
        <strong title={file.id}>{file.name}</strong>
        <small>{DATA_FILE_STATUS_LABEL[file.status]}</small>
      </div>
      <div className={styles.detailTable}>
        <div>
          <span>경로</span>
          <b title={file.id}>{file.id}</b>
        </div>
        <div>
          <span>분류</span>
          <b>{file.category}</b>
        </div>
        <div>
          <span>최상위 타입</span>
          <b>{file.rootType ?? "분석되지 않음"}</b>
        </div>
        <div>
          <span>항목 수</span>
          <b>{file.itemCount ?? "해당 없음"}</b>
        </div>
        <div>
          <span>필드 수</span>
          <b>{file.fields.length}</b>
        </div>
        <div>
          <span>참조 오류</span>
          <b>{fileIssues.length}개</b>
        </div>
        {fileIssues.slice(0, 5).map((issue, index) => (
          <div key={`${issue.sourceField}:${issue.value}:${index}`}>
            <span>{issue.sourceField}</span>
            <b>
              {issue.value} ·{" "}
              {issue.reason === "missing"
                ? "대상 없음"
                : issue.reason === "duplicate"
                  ? "ID 중복"
                  : "타입 불일치"}
            </b>
          </div>
        ))}
        {file.issue && (
          <div>
            <span>분석 상태</span>
            <b>{file.issue}</b>
          </div>
        )}
        <div className={styles.detailSection}>
          <strong>참조하는 파일</strong>
          <b>{outgoing.length}개</b>
        </div>
        {outgoing.map((reference) => (
          <div key={`${reference.sourceField}:${reference.targetFileId}`}>
            <span title={reference.sourceField}>{reference.sourceField}</span>
            <b title={reference.targetFileId}>
              {reference.targetFileId} ·{" "}
              {reference.evidence === "verified" ? "검증" : "후보"} ·{" "}
              {REFERENCE_VALIDATION_LABEL[reference.validation]}
            </b>
          </div>
        ))}
        <div className={styles.detailSection}>
          <strong>참조되는 파일</strong>
          <b>{incoming.length}개</b>
        </div>
        {incoming.map((reference) => (
          <div key={`${reference.sourceFileId}:${reference.sourceField}`}>
            <span title={reference.sourceFileId}>{reference.sourceFileId}</span>
            <b>
              {reference.evidence === "verified" ? "검증" : "후보"} ·{" "}
              {REFERENCE_VALIDATION_LABEL[reference.validation]}
            </b>
          </div>
        ))}
      </div>
      {sample && (
        <>
          <div className={styles.sampleHeader}>
            <strong>⌘ 데이터 미리보기</strong>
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
        </>
      )}
    </aside>
  );
}

export default DataFileDetails;
