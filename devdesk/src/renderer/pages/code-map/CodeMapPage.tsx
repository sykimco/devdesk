import { useEffect, useState } from "react";
import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import type { NodeType } from "../../shared/types/models";
import FileExplorer from "./components/FileExplorer";
import CodeMapGraph from "./components/CodeMapGraph";
import NodeDetails from "./components/NodeDetails";
import CodeMapInsights from "./components/CodeMapInsights";
import { findImpactedNodeIds } from "./findImpactedNodeIds";
import styles from "./CodeMapPage.module.css";

function CodeMapPage({ projectPath }: { projectPath?: string }) {
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<NodeType | "all">("all");
  const [zoom, setZoom] = useState(1);
  const [showImpact, setShowImpact] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectPath) return;
    let active = true;
    setSnapshot(null);
    setSelectedId(null);
    setError("");
    window.devdesk.projects.codeMap(projectPath).then(
      (result) => {
        if (active) {
          setSnapshot(result);
          setSelectedId(result.nodes[0]?.id ?? null);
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
  const relatedIds = new Set(
    snapshot.edges
      .filter(
        (edge) => edge.source === selectedId || edge.target === selectedId,
      )
      .flatMap((edge) => [edge.source, edge.target]),
  );
  const candidates = snapshot.nodes.filter(
    (node) =>
      typeFilter === "all" ||
      node.type === typeFilter ||
      node.id === selectedId,
  );
  const graphNodes = [
    ...candidates.filter((node) => node.id === selectedId),
    ...candidates.filter(
      (node) => node.id !== selectedId && relatedIds.has(node.id),
    ),
    ...candidates.filter(
      (node) => node.id !== selectedId && !relatedIds.has(node.id),
    ),
  ]
    .slice(0, 12)
    .map((node, index) => ({
      ...node,
      x: 105 + (index % 3) * 265,
      y: 60 + Math.floor(index / 3) * 115,
    }));
  const graphIds = new Set(graphNodes.map((node) => node.id));
  const graphEdges = snapshot.edges.filter(
    (edge) => graphIds.has(edge.source) && graphIds.has(edge.target),
  );
  const impactedIds =
    showImpact && selectedId
      ? findImpactedNodeIds(selectedId, snapshot.edges)
      : [];

  return (
    <main className={styles.page}>
      <div className={styles.mainGrid}>
        <FileExplorer
          nodes={snapshot.nodes}
          selectedId={selectedId}
          onSelect={setSelectedId}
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
              <span className={styles.muted}>
                선택 파일과 주변 파일을 표시합니다
              </span>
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
                title="선택 파일을 import하는 파일"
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
          <div className={styles.graphGrid}>
            <CodeMapGraph
              nodes={graphNodes}
              edges={graphEdges}
              selectedId={selectedId}
              highlightIds={impactedIds}
              zoom={zoom}
              onSelect={setSelectedId}
            />
            <NodeDetails node={selected} />
          </div>
          <CodeMapInsights
            node={selected}
            nodes={snapshot.nodes}
            edges={snapshot.edges}
            projectPath={projectPath}
            onSelect={setSelectedId}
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
