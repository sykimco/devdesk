import { useState } from "react";
import DataFileList from "./components/DataFileList";
import DataGraph from "./components/DataGraph";
import DataFileDetails from "./components/DataFileDetails";
import DataMapTables from "./components/DataMapTables";
import styles from "./DataMapPage.module.css";

function DataMapPage({ projectPath: _projectPath }: { projectPath?: string }) {
  const [selectedId, setSelectedId] = useState("monsters");
  const [mode, setMode] = useState<"graph" | "structure">("graph");
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");
  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerText}>
          <span className={styles.headerIcon}>▤</span>
          <h2>Data Map</h2>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            disabled
            title="참조 규칙 설정은 아직 연결되지 않았습니다."
          >
            참조 규칙 설정
          </button>
          <button
            type="button"
            disabled
            title="JSON 분석 기능은 아직 연결되지 않았습니다."
          >
            ⟳ 분석 다시하기
          </button>
        </div>
      </header>
      <div className={styles.mainGrid}>
        <DataFileList selectedId={selectedId} onSelect={setSelectedId} />
        <section className={styles.mapPanel}>
          <div className={styles.mapToolbar}>
            <div className={styles.viewTabs}>
              <button
                className={mode === "graph" ? styles.activeTab : undefined}
                onClick={() => setMode("graph")}
              >
                파일 관계도
              </button>
              <button
                className={mode === "structure" ? styles.activeTab : undefined}
                onClick={() => setMode("structure")}
              >
                데이터 관계도
              </button>
            </div>
            <input
              className={styles.mapSearch}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="⌕  파일 검색..."
              aria-label="관계도 파일 검색"
            />
            <button
              className={styles.zoomButton}
              onClick={() =>
                setZoom((value) =>
                  Math.max(0.75, Math.round((value - 0.25) * 100) / 100),
                )
              }
              aria-label="축소"
            >
              −
            </button>
            <span className={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
            <button
              className={styles.zoomButton}
              onClick={() =>
                setZoom((value) =>
                  Math.min(1.5, Math.round((value + 0.25) * 100) / 100),
                )
              }
              aria-label="확대"
            >
              ＋
            </button>
            <button
              className={styles.zoomButton}
              onClick={() => setZoom(1)}
              aria-label="확대 초기화"
            >
              ⛶
            </button>
          </div>
          <DataGraph
            selectedId={selectedId}
            mode={mode}
            zoom={zoom}
            query={query}
            onSelect={setSelectedId}
          />
        </section>
        <DataFileDetails selectedId={selectedId} />
      </div>
      <DataMapTables selectedId={selectedId} />
      <p className={styles.mockNotice}>
        현재 파일 목록, 참조 관계와 샘플 JSON은 화면용 목업 데이터입니다.
      </p>
    </main>
  );
}

export default DataMapPage;
