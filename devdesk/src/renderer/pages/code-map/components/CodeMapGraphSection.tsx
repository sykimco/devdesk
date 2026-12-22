import type { GraphView } from "../buildCodeMapView";
import type { FolderLevel } from "../buildFolderLevel";
import { Icon } from "../../../shared/components/ui";
import CodeMapGraph from "./CodeMapGraph";
import styles from "../CodeMapPage.module.css";

type Props = {
  graph: GraphView | null;
  folderLevel: FolderLevel | null;
  selectionKind: "structure" | "file" | "cycles" | "unused";
  selectionId?: string;
  selectedFile?: { id: string };
  cycleCount: number;
  issueEdgeKeys: ReadonlySet<string>;
  pickedEdge: string | null;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onStructure: () => void;
  onOpenFolder: (path: string) => void;
  onSelect: (id: string) => void;
  onEdgeSelect: (key: string) => void;
};

/** 그래프 탐색 컨트롤과 범례를 함께 렌더링한다. */
export function CodeMapGraphSection({
  graph,
  folderLevel,
  selectionKind,
  selectionId,
  selectedFile,
  cycleCount,
  issueEdgeKeys,
  pickedEdge,
  canGoBack,
  canGoForward,
  onBack: goBack,
  onForward: goForward,
  onStructure,
  onOpenFolder,
  onSelect,
  onEdgeSelect,
}: Props) {
  return (
    <>
      {!graph && (
        <div className={styles.backRow}>
          <button
            type="button"
            className={styles.graphBack}
            onClick={goBack}
            disabled={!canGoBack}
            aria-label="뒤로"
            title="뒤로 (←)"
          >
            <Icon name="chevronLeft" size={9} />
          </button>
          <button
            type="button"
            className={styles.navLink}
            onClick={() => onStructure()}
          >
            폴더 구조
          </button>
        </div>
      )}

      {graph && (
        <>
          <div
            className={
              graph.nodes.length === 0
                ? styles.graphFrameEmpty
                : folderLevel
                  ? styles.graphFrameTall
                  : styles.graphFrame
            }
          >
            <div className={styles.graphNav}>
              <button
                type="button"
                className={styles.graphBack}
                onClick={goBack}
                disabled={!canGoBack}
                aria-label="뒤로"
                title="뒤로 (←)"
              >
                <Icon name="chevronLeft" size={9} />
              </button>
              <button
                type="button"
                className={styles.graphBack}
                onClick={goForward}
                disabled={!canGoForward}
                aria-label="앞으로"
                title="앞으로 (→)"
              >
                <Icon name="chevronRight" size={9} />
              </button>
              {!folderLevel && <span className={styles.graphNavSep} />}
              {!folderLevel && (
                <button
                  type="button"
                  className={styles.navLink}
                  onClick={() => onStructure()}
                >
                  폴더 구조로
                </button>
              )}
              {folderLevel && <span className={styles.graphNavSep} />}
              {folderLevel && (
                <nav className={styles.crumbs} aria-label="폴더 경로">
                  {folderLevel.crumbs.map((crumb, index) => {
                    const last = index === folderLevel.crumbs.length - 1;
                    return (
                      <span key={crumb.path} className={styles.crumbItem}>
                        {index > 0 && (
                          <span className={styles.crumbSep}>/</span>
                        )}
                        {last ? (
                          <span
                            className={styles.crumbCurrent}
                            aria-current="page"
                          >
                            {crumb.label}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className={styles.crumbLink}
                            onClick={() => onOpenFolder(crumb.path)}
                          >
                            {crumb.label}
                          </button>
                        )}
                      </span>
                    );
                  })}
                </nav>
              )}
            </div>
            <p className={styles.keyHint} aria-hidden="true">
              <kbd>←</kbd> 뒤로 <kbd>→</kbd> 앞으로
            </p>
            {graph.nodes.length === 0 ? (
              <p className={styles.graphEmpty}>
                이 폴더 안에는 서로 이어진 파일이 없어요.
              </p>
            ) : (
              <CodeMapGraph
                // 보는 화면이 바뀌면 새로 그려서 처음부터 전체가 보이게 맞춘다.
                key={
                  selectionKind === "structure"
                    ? `structure:${folderLevel?.folder ?? ""}`
                    : selectionKind === "file"
                      ? `file:${selectionId}`
                      : selectionKind
                }
                nodes={graph.nodes}
                edges={graph.edges}
                selectedId={selectedFile?.id ?? null}
                highlightIds={
                  selectedFile
                    ? graph.nodes
                        .map((node) => node.id)
                        .filter((id) => id !== selectedFile.id)
                    : []
                }
                focusNodeId={null}
                zoom={0.9}
                onSelect={onSelect}
                issueEdgeKeys={issueEdgeKeys}
                fitAll
                minFitZoom={folderLevel ? 0.3 : 0.6}
                edgeType={folderLevel ? "default" : "smoothstep"}
                onEdgeSelect={
                  folderLevel ? (key) => onEdgeSelect(key) : undefined
                }
                selectedEdgeKey={pickedEdge}
              />
            )}
          </div>
          {graph.nodes.length > 0 && (
            <p className={styles.legend}>
              <span className={styles.legendSolid} /> 런타임 의존
              <span className={styles.legendDashed} /> 타입 의존
              {(selectionKind === "cycles" ||
                (folderLevel && cycleCount > 0)) && (
                <>
                  <span className={styles.legendIssue} /> 순환 참조
                </>
              )}
              {folderLevel && (
                <>
                  <span className={styles.legendDot} /> 안에 순환 있음
                  <span className={styles.legendHollow} /> 고립 파일
                  <span className={styles.legendCount}>6</span> 참조 수
                </>
              )}
            </p>
          )}
        </>
      )}
    </>
  );
}
