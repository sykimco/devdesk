import { useEffect, useMemo, useState } from "react";
import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { NodeType } from "../../shared/types/models";
import FileExplorer from "./components/FileExplorer";
import CodeMapGraph from "./components/CodeMapGraph";
import NodeDetails from "./components/NodeDetails";
import CodeMapInsights from "./components/CodeMapInsights";
import { buildCodeMapView, type CodeMapMode } from "./buildCodeMapView";
import { findImpactedNodeIds } from "./findImpactedNodeIds";
import styles from "./CodeMapPage.module.css";

function CodeMapPage({ projectPath }: { projectPath?: string }) {
  const [folderDepth, setFolderDepth] = useState(3);
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<CodeMapMode>("modules");
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(
    new Set(),
  );
  const [typeFilter, setTypeFilter] = useState<NodeType | "all">("all");
  const [zoom, setZoom] = useState(1);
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
    setMode("modules");
    setExpandedFolderIds(new Set());
    setFolderDepth(3);
    setError("");
    window.devdesk.projects.codeMap(projectPath).then(
      (result) => {
        if (active) setSnapshot(result);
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
  const visibleImpactIds = [
    ...new Set(
      impactedIds
        .map((id) => graphView.representativeByFile.get(id))
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const selectFile = (id: string) => {
    setSelectedId(id);
  };
  const selectGraphNode = (id: string) => {
    if (id.startsWith("module:")) {
      setExpandedFolderIds((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    } else selectFile(id);
  };

  return (
    <main className={styles.page}>
      <div className={styles.mainGrid}>
        <FileExplorer
          nodes={snapshot.nodes}
          selectedId={selectedId}
          onSelect={selectFile}
        />
        <div className={styles.workArea}>
          <section className={styles.mapToolbar}>
            <div className={styles.panelHeader}>
              <h2>
                <span className={styles.blueIcon}>♧</span> 코드 맵
              </h2>
              <span className={styles.muted}>
                {snapshot.nodes.length}개 파일 · {snapshot.edges.length}개
                import 관계
              </span>
            </div>
            <div className={styles.mapControls}>
              {mode === "modules" && (
                <select
                  value={folderDepth}
                  onChange={(e) => {
                    setFolderDepth(Number(e.target.value));
                    setExpandedFolderIds(new Set());
                  }}
                  aria-label="폴더 깊이 선택"
                >
                  {Array.from({ length: 5 }, (_, i) => i + 1).map((depth) => (
                    <option key={depth} value={depth}>
                      {depth}단계
                    </option>
                  ))}
                </select>
              )}
              <div className={styles.viewTabs}>
                <button
                  className={mode === "modules" ? styles.activeView : undefined}
                  onClick={() => setMode("modules")}
                >
                  모듈
                </button>
                <button
                  className={mode === "focus" ? styles.activeView : undefined}
                  onClick={() => {
                    if (!selectedId) setSelectedId(snapshot.nodes[0].id);
                    setMode("focus");
                  }}
                >
                  선택 파일
                </button>
                <button
                  className={mode === "all" ? styles.activeView : undefined}
                  onClick={() => setMode("all")}
                >
                  전체 보기
                </button>
              </div>
              <select
                aria-label="파일 유형"
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(event.target.value as NodeType | "all")
                }
              >
                <option value="all">전체</option>
                <option value="controller">Controller</option>
                <option value="service">Service</option>
                <option value="repository">Repository</option>
                <option value="entity">Model</option>
                <option value="component">Component</option>
                <option value="class">Class</option>
              </select>
              <button
                className={showImpact ? styles.activeImpact : undefined}
                onClick={() => setShowImpact(!showImpact)}
                disabled={mode !== "focus"}
                title="간접적으로 영향받는 파일까지 표시"
              >
                영향
              </button>
              <button
                onClick={() =>
                  setZoom((value) =>
                    Math.max(0.7, Math.round((value - 0.1) * 10) / 10),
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
                    Math.min(1.5, Math.round((value + 0.1) * 10) / 10),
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
          <div className={styles.graphGrid}>
            <CodeMapGraph
              nodes={graphView.nodes}
              edges={graphView.edges}
              selectedId={visibleSelectedId}
              highlightIds={visibleImpactIds}
              zoom={zoom}
              onSelect={selectGraphNode}
            />
            <NodeDetails node={selected} />
          </div>
          <CodeMapInsights
            node={selected}
            nodes={snapshot.nodes}
            edges={snapshot.edges}
            projectPath={projectPath}
            onSelect={selectFile}
          />
        </div>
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
