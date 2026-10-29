import { useState } from "react";
import { CODE_EDGES, CODE_NODES } from "../../shared/data/mockData";
import type { NodeType } from "../../shared/types/models";
import FileExplorer from "./components/FileExplorer";
import CodeMapGraph from "./components/CodeMapGraph";
import NodeDetails from "./components/NodeDetails";
import CodeMapInsights from "./components/CodeMapInsights";
import { findImpactedNodeIds } from "./findImpactedNodeIds";
import styles from "./CodeMapPage.module.css";

type View = "구조도" | "의존성 그래프" | "모듈 관계";

function CodeMapPage() {
  const [selectedId, setSelectedId] = useState<string | null>("n3");
  const [view, setView] = useState<View>("구조도");
  const [typeFilter, setTypeFilter] = useState<NodeType | "all">("all");
  const [zoom, setZoom] = useState(1);
  const [showImpact, setShowImpact] = useState(false);
  const selected = CODE_NODES.find((node) => node.id === selectedId) ?? null;
  const visibleNodes =
    typeFilter === "all"
      ? CODE_NODES
      : CODE_NODES.filter(
          (node) => node.type === typeFilter || node.id === selectedId,
        );
  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = CODE_EDGES.filter(
    (edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target),
  );
  const impactedIds =
    showImpact && selectedId ? findImpactedNodeIds(selectedId, CODE_EDGES) : [];

  return (
    <main className={styles.page}>
      <div className={styles.mainGrid}>
        <FileExplorer
          nodes={CODE_NODES}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        <div className={styles.workArea}>
          <section className={styles.mapToolbar}>
            <div className={styles.panelHeader}>
              <h2>
                <span className={styles.blueIcon}>♧</span> 코드 맵
              </h2>
            </div>
            <div className={styles.mapControls}>
              <div className={styles.viewTabs}>
                {(["구조도", "의존성 그래프", "모듈 관계"] as View[]).map(
                  (item) => (
                    <button
                      key={item}
                      className={view === item ? styles.activeView : undefined}
                      onClick={() => setView(item)}
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
              <div className={styles.legend}>
                <span>● Controller</span>
                <span>● Service</span>
                <span>● Model</span>
                <span>● Repository</span>
              </div>
              <select
                aria-label="노드 유형"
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
              </select>
              <button
                className={showImpact ? styles.activeImpact : undefined}
                onClick={() => setShowImpact(!showImpact)}
                title="선택 노드의 영향 범위"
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
              nodes={visibleNodes}
              edges={visibleEdges}
              selectedId={selectedId}
              highlightIds={impactedIds}
              zoom={zoom}
              onSelect={setSelectedId}
            />
            <NodeDetails node={selected} />
          </div>
          <CodeMapInsights
            node={selected}
            nodes={CODE_NODES}
            edges={CODE_EDGES}
            onSelect={setSelectedId}
          />
        </div>
      </div>
      <p className={styles.mockNote}>
        코드 맵의 파일·관계·코드 미리보기는 현재 목업 데이터입니다.
      </p>
    </main>
  );
}

export default CodeMapPage;
