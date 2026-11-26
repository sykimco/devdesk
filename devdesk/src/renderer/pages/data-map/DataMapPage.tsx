import { useEffect, useState } from "react";
import type {
  DataMapSnapshot,
  JsonReference,
  JsonReferenceRule,
} from "../../shared/types/dataMap";
import DataFileList from "./components/DataFileList";
import DataGraph from "./components/DataGraph";
import DataFileDetails from "./components/DataFileDetails";
import DataMapTables from "./components/DataMapTables";
import ReferenceRuleDialog from "./components/ReferenceRuleDialog";
import DataRecordExplorer from "./components/DataRecordExplorer";
import styles from "./DataMapPage.module.css";

function DataMapPage({ projectId }: { projectId: string }) {
  const [snapshot, setSnapshot] = useState<DataMapSnapshot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<"graph" | "structure">("graph");
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [selectedReference, setSelectedReference] =
    useState<JsonReference | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setSnapshot(null);
    setSelectedId(null);
    setSelectedRecordId(null);
    setSelectedReference(null);
    window.devdesk.dataMap.analyze(projectId).then(
      (result) => {
        if (!active) return;
        setSnapshot(result);
        setSelectedId(
          result.files.find(
            (file) => file.status === "analyzed" || file.status === "partial",
          )?.id ??
            result.files[0]?.id ??
            null,
        );
        setLoading(false);
      },
      (reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof Error
            ? reason.message
            : "JSON 파일을 분석하지 못했습니다.",
        );
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [projectId, refresh]);

  if (loading)
    return (
      <main className={styles.page} role="status">
        JSON 파일을 분석하는 중입니다.
      </main>
    );
  if (error)
    return (
      <main className={styles.page} role="alert">
        {error}
      </main>
    );
  if (!snapshot) return null;

  const verified = snapshot.references.filter(
    (reference) =>
      reference.evidence === "verified" && reference.matchedCount > 0,
  );
  const connectedIds = new Set(
    verified.flatMap((reference) => [
      reference.sourceFileId,
      reference.targetFileId,
    ]),
  );
  const connectedFiles = snapshot.files.filter((file) =>
    connectedIds.has(file.id),
  );
  const saveRule = async (rule: JsonReferenceRule) => {
    await window.devdesk.dataMap.saveRule(projectId, rule);
    setRefresh((value) => value + 1);
  };
  const deleteRule = async (ruleId: string) => {
    await window.devdesk.dataMap.deleteRule(projectId, ruleId);
    setRefresh((value) => value + 1);
  };

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div className={styles.headerText}>
          <span className={styles.headerIcon}>▤</span>
          <h2>Data Map</h2>
          <p>프로젝트 JSON 파일의 구조와 참조 관계를 확인합니다.</p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" onClick={() => setRulesOpen(true)}>
            참조 규칙 설정
          </button>
          <button
            type="button"
            onClick={() => setRefresh((value) => value + 1)}
          >
            ⟳ 분석 다시하기
          </button>
        </div>
      </header>
      {snapshot.files.length === 0 ? (
        <section className={styles.panel} role="status">
          분석할 JSON 파일이 없습니다.
        </section>
      ) : (
        <>
          <div className={styles.mainGrid}>
            <DataFileList
              files={snapshot.files}
              references={verified}
              connectedFileCount={connectedIds.size}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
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
                    className={
                      mode === "structure" ? styles.activeTab : undefined
                    }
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
                      Math.max(0.25, Math.round((value - 0.25) * 100) / 100),
                    )
                  }
                  aria-label="축소"
                >
                  −
                </button>
                <span className={styles.zoomValue}>
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  className={styles.zoomButton}
                  onClick={() =>
                    setZoom((value) =>
                      Math.min(2, Math.round((value + 0.25) * 100) / 100),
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
              {mode === "graph" ? (
                <>
                  <DataGraph
                    files={connectedFiles}
                    references={verified}
                    selectedId={selectedId}
                    mode={mode}
                    zoom={zoom}
                    query={query}
                    onSelect={setSelectedId}
                    onSelectReference={setSelectedReference}
                    onZoomChange={setZoom}
                  />
                  {selectedReference && (
                    <p className={styles.referenceInfo}>
                      {selectedReference.sourceFileId} ·{" "}
                      {selectedReference.sourceField} →{" "}
                      {selectedReference.targetFileId} ·{" "}
                      {selectedReference.targetField} ·{" "}
                      {selectedReference.matchedCount}개 일치 ·{" "}
                      {selectedReference.unmatchedCount}개 미발견 ·{" "}
                      {selectedReference.typeMismatchCount}개 타입 불일치
                    </p>
                  )}
                  {selectedId && !connectedIds.has(selectedId) && (
                    <p className={styles.referenceInfo}>
                      선택한 파일에는 확인된 참조 관계가 없습니다. 왼쪽 목록에서
                      데이터는 계속 탐색할 수 있습니다.
                    </p>
                  )}
                </>
              ) : (
                <DataRecordExplorer
                  file={snapshot.files.find((file) => file.id === selectedId)}
                  records={snapshot.records}
                  links={snapshot.recordLinks}
                  issues={snapshot.referenceIssues}
                  selectedRecordId={selectedRecordId}
                  onSelectRecord={setSelectedRecordId}
                  onSelectFile={setSelectedId}
                />
              )}
            </section>
            <DataFileDetails
              files={snapshot.files}
              references={verified}
              issues={snapshot.referenceIssues}
              selectedId={selectedId}
            />
          </div>
          <DataMapTables
            files={snapshot.files}
            references={verified}
            records={snapshot.records}
            selectedId={selectedId}
          />
        </>
      )}
      {(snapshot.partial || snapshot.excludedFileCount > 0) && (
        <p className={styles.analysisNotice} role="status">
          분석 {snapshot.scannedFileCount}개 · 기본 제외{" "}
          {snapshot.excludedFileCount}개
          {snapshot.issues.length > 0 && ` · ${snapshot.issues.join(" ")}`}
        </p>
      )}
      {rulesOpen && (
        <ReferenceRuleDialog
          files={snapshot.files}
          references={snapshot.references}
          rules={snapshot.rules}
          onSave={saveRule}
          onDelete={deleteRule}
          onClose={() => setRulesOpen(false)}
        />
      )}
    </main>
  );
}

export default DataMapPage;
