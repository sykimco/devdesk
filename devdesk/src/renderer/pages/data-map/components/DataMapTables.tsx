import type {
  JsonFileStructure,
  JsonReference,
  JsonRecord,
} from "../../../shared/types/dataMap";
import styles from "../DataMapPage.module.css";

type Props = {
  files: JsonFileStructure[];
  references: JsonReference[];
  records: JsonRecord[];
  selectedId: string | null;
};

function DataMapTables({ files, references, records, selectedId }: Props) {
  const selected = files.find((file) => file.id === selectedId);
  if (!selected) return null;
  const outgoing = references.filter(
    (reference) => reference.sourceFileId === selected.id,
  );
  const incoming = references.filter(
    (reference) => reference.targetFileId === selected.id,
  );
  const ownRecords = records
    .filter((record) => record.fileId === selected.id)
    .map((record) => record.data);
  const objects = ownRecords.filter(
    (record): record is Record<string, unknown> =>
      record !== null && typeof record === "object" && !Array.isArray(record),
  );
  const columns = [
    ...new Set(objects.flatMap((record) => Object.keys(record))),
  ].slice(0, 8);
  const renderReferences = (
    items: JsonReference[],
    direction: "outgoing" | "incoming",
  ) =>
    items.length ? (
      items.map((reference) => (
        <tr
          key={`${reference.sourceFileId}:${reference.sourceField}:${reference.targetFileId}`}
        >
          <td>
            {direction === "outgoing"
              ? reference.targetFileId
              : reference.sourceFileId}
          </td>
          <td>
            {direction === "outgoing"
              ? reference.sourceField
              : reference.targetField}
          </td>
          <td>
            {reference.matchedCount} 일치 · {reference.unmatchedCount} 미발견 ·{" "}
            {reference.evidence === "verified" ? "검증" : "후보"}
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan={3}>참조 관계가 없습니다.</td>
      </tr>
    );
  return (
    <div className={styles.bottomGrid}>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> 연결된 파일{" "}
          <em>({outgoing.length})</em>
        </h3>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>파일명</th>
                <th>참조 필드</th>
                <th>일치 상태</th>
              </tr>
            </thead>
            <tbody>{renderReferences(outgoing, "outgoing")}</tbody>
          </table>
        </div>
      </section>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> 이 파일을 참조하는 파일{" "}
          <em>({incoming.length})</em>
        </h3>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>파일명</th>
                <th>대상 필드</th>
                <th>일치 상태</th>
              </tr>
            </thead>
            <tbody>{renderReferences(incoming, "incoming")}</tbody>
          </table>
        </div>
      </section>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> 데이터 미리보기{" "}
          <em>({selected.itemCount ?? "—"})</em>
        </h3>
        <div className={styles.tableWrap}>
          {columns.length ? (
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {objects.map((record, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td key={column}>
                        {typeof record[column] === "object"
                          ? JSON.stringify(record[column])
                          : String(record[column] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : selected.preview !== null ? (
            <p className={styles.empty}>{JSON.stringify(selected.preview)}</p>
          ) : (
            <p className={styles.empty}>미리볼 데이터가 없습니다.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default DataMapTables;
