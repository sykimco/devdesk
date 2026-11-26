import type {
  JsonFileStructure,
  JsonRecord,
  JsonRecordLink,
  JsonReferenceIssue,
} from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  file: JsonFileStructure | undefined;
  records: JsonRecord[];
  links: JsonRecordLink[];
  issues: JsonReferenceIssue[];
  selectedRecordId: string | null;
  onSelectRecord: (id: string) => void;
  onSelectFile: (id: string) => void;
};

function DataRecordExplorer({
  file,
  records,
  links,
  issues,
  selectedRecordId,
  onSelectRecord,
  onSelectFile,
}: Props) {
  if (!file)
    return <div className={styles.structureView}>JSON 파일을 선택하세요.</div>;
  const own = records.filter((record) => record.fileId === file.id);
  const selected = records.find(
    (record) => record.id === selectedRecordId && record.fileId === file.id,
  );
  const outgoing = selected
    ? links.filter((link) => link.sourceRecordId === selected.id)
    : [];
  const incoming = selected
    ? links.filter((link) => link.targetRecordId === selected.id)
    : [];
  const recordIssues = selected
    ? issues.filter((issue) => issue.sourceRecordId === selected.id)
    : [];
  const byId = new Map(records.map((record) => [record.id, record]));
  return (
    <div className={styles.recordExplorer}>
      <h3>{file.name} 데이터 관계도</h3>
      <p>항목을 선택하면 승인된 규칙으로 확인한 참조와 역참조를 보여줍니다.</p>
      {file.itemCount !== null && file.itemCount > own.length && (
        <p role="status">
          성능을 위해 앞의 {own.length}개 항목만 탐색합니다. 전체 항목은{" "}
          {file.itemCount}개입니다.
        </p>
      )}
      {file.issue && <p role="status">{file.issue}</p>}
      <div className={styles.recordList}>
        {own.map((record) => (
          <button
            type="button"
            key={record.id}
            className={record.id === selected?.id ? styles.recordSelected : ""}
            onClick={() => onSelectRecord(record.id)}
          >
            {record.label}
            {record.identifier && <small>{record.identifier}</small>}
          </button>
        ))}
        {own.length === 0 && <p>표시할 데이터 항목이 없습니다.</p>}
      </div>
      {selected && (
        <div className={styles.recordRelations}>
          <h4>{selected.label}</h4>
          <pre>{JSON.stringify(selected.data, null, 2)}</pre>
          <h4>참조하는 데이터 ({outgoing.length})</h4>
          {outgoing.map((link, index) => (
            <button
              type="button"
              key={`${link.targetRecordId}:${index}`}
              onClick={() => {
                onSelectFile(link.targetFileId);
                onSelectRecord(link.targetRecordId);
              }}
            >
              {link.sourceField} · {link.value} →{" "}
              {byId.get(link.targetRecordId)?.label}{" "}
              <small>{link.targetFileId}</small>
            </button>
          ))}
          {outgoing.length === 0 && <p>승인된 참조 관계가 없습니다.</p>}
          {recordIssues.map((issue, index) => (
            <p
              key={`${issue.sourceField}:${issue.value}:${index}`}
              role="status"
            >
              참조 오류 · {issue.sourceField}: {issue.value} ·{" "}
              {issue.reason === "missing"
                ? "대상 없음"
                : issue.reason === "duplicate"
                  ? "대상 ID 중복"
                  : "타입 불일치"}
            </p>
          ))}
          <h4>이 데이터를 참조하는 데이터 ({incoming.length})</h4>
          {incoming.map((link, index) => (
            <button
              type="button"
              key={`${link.sourceRecordId}:${index}`}
              onClick={() => {
                onSelectFile(link.sourceFileId);
                onSelectRecord(link.sourceRecordId);
              }}
            >
              {byId.get(link.sourceRecordId)?.label}{" "}
              <small>
                {link.sourceFileId} · {link.sourceField}
              </small>
            </button>
          ))}
          {incoming.length === 0 && <p>승인된 역참조 관계가 없습니다.</p>}
        </div>
      )}
      <h4>필드 구조</h4>
      <div className={styles.recordFields}>
        {file.fields.map((field) => (
          <div key={field.path}>
            <span>{field.path}</span>
            <small>{field.types.join(" | ")}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DataRecordExplorer;
