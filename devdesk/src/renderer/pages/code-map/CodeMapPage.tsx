import { useEffect, useMemo, useState, Profiler } from "react";
import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { NodeType } from "../../shared/types/models";
import FileExplorer from "./components/FileExplorer";
import CodeMapGraph from "./components/CodeMapGraph";
import NodeDetails from "./components/NodeDetails";
import { buildCodeMapView, type CodeMapMode } from "./buildCodeMapView";
import { findImpactedNodeIds } from "./findImpactedNodeIds";
import styles from "./CodeMapPage.module.css";

function getFolderIds(snapshot: CodeMapSnapshot): Set<string> {
  const ids = new Set<string>();
  for (const node of snapshot.nodes) {
    const directories = node.path.split("/").slice(0, -1);
    for (let depth = 1; depth <= directories.length; depth++) {
      ids.add(`module:${directories.slice(0, depth).join("/")}`);
    }
  }
  return ids;
}

function getAncestorIds(path: string): string[] {
  const directories = path.split("/").slice(0, -1);
  return directories.map(
    (_, index) => `module:${directories.slice(0, index + 1).join("/")}`,
  );
}

function CodeMapPage({ projectPath }: { projectPath?: string }) {
  const [folderDepth, setFolderDepth] = useState(1);
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusNodeId, setFocusNodeId] = useState<string | null>(null);
  const [showExplorer, setShowExplorer] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [mode, setMode] = useState<CodeMapMode>("all");
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(
    new Set(),
  );
  const [typeFilter, setTypeFilter] = useState<NodeType | "all">("all");
  const [zoom, setZoom] = useState(0.9);
  const [showImpact, setShowImpact] = useState(false);
  const [error, setError] = useState("");
  const viewSelectedId = mode === "modules" ? null : selectedId;
  const graphView = useMemo(
    () =>
      snapshot
        ? buildCodeMapView(
            snapshot,
            mode,
            viewSelectedId,
            typeFilter,
            showImpact,
            folderDepth,
            expandedFolderIds,
          )
        : {
            nodes: [],
            edges: [],
            hiddenCount: 0,
            representativeByFile: new Map<string, string>(),
          },
    [
      snapshot,
      mode,
      viewSelectedId,
      typeFilter,
      showImpact,
      folderDepth,
      expandedFolderIds,
    ],
  );

  useEffect(() => {
    if (!projectPath) return;
    let active = true;
    setSnapshot(null);
    setSelectedId(null);
    setFocusNodeId(null);
    setMode("all");
    setExpandedFolderIds(new Set());
    setFolderDepth(1);
    setError("");
    window.devdesk.projects.codeMap(projectPath).then(
      (result) => {
        if (active) {
          setExpandedFolderIds(getFolderIds(result));
          setSnapshot(result);
        }
      },
      (reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "코드 맵을 불러오지 못했습니다.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [projectPath]);

  if (!projectPath)
    return <main className={styles.page}>프로젝트를 선택해 주세요.</main>;
  if (error)
    return (
      <main className={styles.page} role="alert">
        {error}
      </main>
    );
  if (!snapshot)
    return (
      <main className={styles.page} role="status">
        프로젝트 파일을 분석하는 중입니다.
      </main>
    );
  if (snapshot.nodes.length === 0)
    return (
      <main className={styles.page} role="status">
        이 프로젝트의 소스 파일이 없습니다.
      </main>
    );

  const selected =
    snapshot.nodes.find((node) => node.id === selectedId) ?? null;
  const impactedIds =
    showImpact && selectedId
      ? findImpactedNodeIds(selectedId, snapshot.edges)
      : [];
  const visibleSelectedId = selectedId
    ? (graphView.representativeByFile.get(selectedId) ?? null)
    : null;
  const directIds = selectedId
    ? snapshot.edges
        .filter(
          (edge) => edge.source === selectedId || edge.target === selectedId,
        )
        .map((edge) => (edge.source === selectedId ? edge.target : edge.source))
    : [];
  const visibleImpactIds = [
    ...new Set(
      [...directIds, ...impactedIds]
        .map((id) => graphView.representativeByFile.get(id))
        .filter((id): id is string => Boolean(id) && id !== visibleSelectedId),
    ),
  ];
  const selectFile = (id: string) => {
    setSelectedId(id);
    const file = snapshot.nodes.find((node) => node.id === id);
    if (file) {
      setExpandedFolderIds((current) => {
        const missing = getAncestorIds(file.path).filter(
          (folder) => !current.has(folder),
        );
        return missing.length ? new Set([...current, ...missing]) : current;
      });
    }
    setFocusNodeId(id);
  };
  const toggleFolder = (id: string) => {
    setExpandedFolderIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const selectGraphNode = (id: string) => {
    if (id.startsWith("module:")) {
      toggleFolder(id);
    } else setSelectedId(id);
  };

  return (
    <main className={styles.page}>
      <div
        className={`${styles.workspace} ${showExplorer ? styles.showExplorer : ""} ${showDetails ? styles.showDetails : ""}`}
      >
        <FileExplorer
          nodes={snapshot.nodes}
          selectedId={selectedId}
          expandedFolderIds={expandedFolderIds}
          onToggleFolder={toggleFolder}
          onSelect={selectFile}
        />
        <div className={styles.graphArea}>
          <section className={styles.mapToolbar}>
            <div className={styles.panelHeader}>
              <h2>의존성 그래프</h2>
              <span className={styles.muted}>
                {snapshot.nodes.length}개 파일 · {snapshot.edges.length}개
                import 관계
              </span>
            </div>
            <div className={styles.mapControls}>
              <button
                type="button"
                className={styles.panelToggle}
                onClick={() => setShowExplorer((open) => !open)}
                aria-label="파일 탐색기 열기 또는 닫기"
              >
                파일
              </button>
              <button
                type="button"
                className={styles.panelToggle}
                onClick={() => setShowDetails((open) => !open)}
                aria-label="파일 상세 열기 또는 닫기"
              >
                상세
              </button>
              <div
                className={styles.viewTabs}
                role="group"
                aria-label="보기 전환"
              >
                <button
                  type="button"
                  aria-pressed={mode === "modules"}
                  className={mode === "modules" ? styles.activeView : undefined}
                  onClick={() => setMode("modules")}
                >
                  모듈
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "focus"}
                  className={mode === "focus" ? styles.activeView : undefined}
                  onClick={() => {
                    if (!selectedId && snapshot.nodes.length > 0) {
                      setSelectedId(snapshot.nodes[0].id);
                    }
                    setMode("focus");
                  }}
                >
                  선택 파일
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "all"}
                  className={mode === "all" ? styles.activeView : undefined}
                  onClick={() => setMode("all")}
                >
                  전체
                </button>
              </div>
              <button
                type="button"
                aria-pressed={showImpact}
                className={showImpact ? styles.activeImpact : undefined}
                onClick={() => setShowImpact(!showImpact)}
                disabled={mode !== "focus"}
                title={
                  mode === "focus"
                    ? "간접적으로 영향받는 파일까지 표시합니다"
                    : "선택 파일 보기에서 사용할 수 있습니다"
                }
              >
                영향
              </button>
              <details className={styles.advancedControls}>
                <summary>필터</summary>
                <div className={styles.advancedMenu}>
                  {mode === "modules" && (
                    <select
                      value={folderDepth}
                      onChange={(e) => {
                        setFolderDepth(Number(e.target.value));
                        setExpandedFolderIds(getFolderIds(snapshot));
                      }}
                      aria-label="폴더 깊이 선택"
                    >
                      {Array.from({ length: 5 }, (_, i) => i + 1).map(
                        (depth) => (
                          <option key={depth} value={depth}>
                            {depth}단계
                          </option>
                        ),
                      )}
                    </select>
                  )}
                  <select
                    aria-label="파일 유형"
                    value={typeFilter}
                    onChange={(event) =>
                      setTypeFilter(event.target.value as NodeType | "all")
                    }
                  >
                    <option value="all">전체 유형</option>
                    <option value="controller">Controller</option>
                    <option value="service">Service</option>
                    <option value="repository">Repository</option>
                    <option value="entity">Model</option>
                    <option value="component">Component</option>
                    <option value="class">Class</option>
                  </select>
                </div>
              </details>
              <button
                onClick={() =>
                  setZoom((value) =>
                    Math.max(0.1, Math.round((value - 0.1) * 10) / 10),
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
                onClick={() =>
                  setZoom((value) =>
                    Math.min(2, Math.round((value + 0.1) * 10) / 10),
                  )
                }
                aria-label="확대"
              >
                ＋
              </button>
            </div>
          </section>
          {mode === "modules" && (
            <p className={styles.graphHint}>
              폴더를 클릭해 같은 그래프 안에서 펼치거나 접을 수 있습니다. 파일
              선택은 상세 정보와 연결선만 강조합니다.
            </p>
          )}
          {mode === "focus" && (
            <p className={styles.graphHint}>
              선택 파일의 직접 관계{showImpact ? "와 간접 영향 범위" : ""} ·{" "}
              {graphView.nodes.length}개 파일
              {graphView.hiddenCount > 0
                ? ` · ${graphView.hiddenCount}개 더 있음`
                : ""}
            </p>
          )}
          {mode === "all" && graphView.nodes.length > 40 && (
            <p className={styles.graphWarning}>
              전체 {graphView.nodes.length}개 파일을 표시합니다. 복잡하면 파일을
              선택해 관계를 좁혀 보세요.
            </p>
          )}
          <div className={styles.graphFrame}>
            {/* <Profiler
                id="CodeMapGraph"
                onRender={(id, phase, actualDuration) => {
                  console.log(`[${id}] ${phase}: ${actualDuration.toFixed(2)} ms`);
                }}
              > */}
            <CodeMapGraph
              nodes={graphView.nodes}
              edges={graphView.edges}
              selectedId={visibleSelectedId}
              highlightIds={visibleImpactIds}
              focusNodeId={
                focusNodeId
                  ? (graphView.representativeByFile.get(focusNodeId) ?? null)
                  : null
              }
              zoom={zoom}
              onSelect={selectGraphNode}
            />
            {/* </Profiler> */}
          </div>
        </div>
        <NodeDetails
          node={selected}
          snapshot={snapshot}
          projectPath={projectPath}
          onSelect={selectFile}
        />
      </div>
      {snapshot.partial && (
        <p className={styles.mockNote}>
          일부 파일은 크기 또는 접근 제한으로 분석하지 못했습니다.
        </p>
      )}
    </main>
  );
}

export default CodeMapPage;
