import { DATA_FILES, FILE_REFERENCES, MONSTER_ROWS } from "../mockDataMap";
import styles from "../DataMapPage.module.css";

type Props = { selectedId: string };

function DataMapTables({ selectedId }: Props) {
  const selected =
    DATA_FILES.find((file) => file.id === selectedId) ?? DATA_FILES[0];
  const outgoing = FILE_REFERENCES.filter(
    (reference) => reference.source === selected.id,
  );
  const incoming = FILE_REFERENCES.filter(
    (reference) => reference.target === selected.id,
  );
  const rows =
    selected.id === "monsters"
      ? MONSTER_ROWS
      : [
          {
            id: Number(selected.sample.id ?? 1),
            name: String(selected.sample.name ?? selected.name),
            type: String(selected.sample.type ?? "데이터"),
            level: Number(selected.sample.level ?? 1),
          },
        ];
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
                <th>참조 데이터 수</th>
              </tr>
            </thead>
            <tbody>
              {outgoing.map((reference) => (
                <tr key={reference.target}>
                  <td>
                    {
                      DATA_FILES.find((file) => file.id === reference.target)
                        ?.name
                    }
                  </td>
                  <td>{reference.fields}</td>
                  <td>{reference.count}</td>
                </tr>
              ))}
              {outgoing.length === 0 && (
                <tr>
                  <td colSpan={3}>연결된 파일이 없습니다.</td>
                </tr>
              )}
            </tbody>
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
                <th>참조 필드</th>
                <th>참조 데이터 수</th>
              </tr>
            </thead>
            <tbody>
              {incoming.map((reference) => (
                <tr key={reference.source}>
                  <td>
                    {
                      DATA_FILES.find((file) => file.id === reference.source)
                        ?.name
                    }
                  </td>
                  <td>{reference.fields}</td>
                  <td>{reference.count}</td>
                </tr>
              ))}
              {incoming.length === 0 && (
                <tr>
                  <td colSpan={3}>이 파일을 참조하는 파일이 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className={styles.panel}>
        <h3 className={styles.panelTitle}>
          <span className={styles.icon}>▤</span> 데이터 목록{" "}
          <em>({selected.count})</em>
        </h3>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>이름</th>
                <th>타입</th>
                <th>레벨</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.name}</td>
                  <td>{row.type}</td>
                  <td>{row.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default DataMapTables;
