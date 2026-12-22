import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import { EmptyState, Icon } from "../../shared/components/ui";
import { ShowMoreButton } from "../../shared/components/ShowMoreButton/ShowMoreButton";
import CodeMapGraph, { edgeKey } from "./components/CodeMapGraph";
import FileDependencies, { RELATION_LABELS } from "./components/FileDependencies";
import { buildCodeMapView, type GraphView } from "./buildCodeMapView";
import { buildFolderLevel, type FolderLevel } from "./buildFolderLevel";
import {
  findCycles,
  findUnusedFiles,
  isCheckedFile,
  issueEdges,
  issueNodeIds,
  type HealthIssue,
} from "./healthChecks";
import styles from "./CodeMapPage.module.css";
import { LoadingState } from "../../shared/components/Spinner/Spinner";

/** 문제 그래프에 그리는 파일 수 상한. 넘으면 아래 목록으로 본다. */
const ISSUE_GRAPH_LIMIT = 12;
/** 파일 목록을 처음에 보여주는 줄 수 */
const ISSUE_LIST_LIMIT = 10;

/**
 * 보고 있는 화면. 폴더 구조가 기본이고, 나머지는 거기서 들어가는 곳이다.
 * 순환과 고립 파일은 건별이 아니라 종류별로 묶어서 본다. 위쪽 칩 하나가 한 종류를 가리킨다.
 */
type Selection =
  | { kind: "structure" }
  | { kind: "file"; id: string }
  | { kind: "cycles" }
  | { kind: "unused" };

/** 뒤로 가기에 쓰는 한 화면의 상태 */
type Place = { selection: Selection; folderPath: string };

const fileName = (id: string) => id.slice(id.lastIndexOf("/") + 1);

function languageSummary(snapshot: CodeMapSnapshot) {
  let java = 0;
  let script = 0;
  let other = 0;
  for (const node of snapshot.nodes) {
    if (node.path.endsWith(".java")) java += 1;
    else if (isCheckedFile(node.path)) script += 1;
    else other += 1;
  }
  return { java, script, other };
}

/** 여러 문제에 걸린 파일을 한 그래프에 모아 그린다. */
function issueGraph(snapshot: CodeMapSnapshot, issues: HealthIssue[]): GraphView {
  const ids = [...new Set(issues.flatMap(issueNodeIds))].sort();
  const visibleIds = new Set(ids.slice(0, ISSUE_GRAPH_LIMIT));
  const nodes = snapshot.nodes
    .filter((node) => visibleIds.has(node.id))
    .map((node) => ({ ...node, kind: "file" as const }));
  return {
    nodes,
    edges: snapshot.edges
      .filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target))
      .map((edge) => ({ ...edge, count: 1 })),
    hiddenCount: Math.max(0, ids.length - ISSUE_GRAPH_LIMIT),
    representativeByFile: new Map(nodes.map((node) => [node.id, node.id])),
  };
}

function CodeMapPage({ projectPath }: { projectPath?: string }) {
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<Selection>({ kind: "structure" });
  const [folderPath, setFolderPath] = useState("");
  const [history, setHistory] = useState<Place[]>([]);
  const [future, setFuture] = useState<Place[]>([]);
  const [pickedEdge, setPickedEdge] = useState<string | null>(null);
  const [fileQuery, setFileQuery] = useState("");
  const [listExpanded, setListExpanded] = useState(false);
  const goBackRef = useRef<() => void>(() => undefined);
  const goForwardRef = useRef<() => void>(() => undefined);

  // ← → 로 뒤로, 앞으로. 마우스 뒤로/앞으로 버튼도 같다.
  useEffect(() => {
    const onMouseUp = (event: MouseEvent) => {
      if (event.button === 3) {
        event.preventDefault();
        goBackRef.current();
      } else if (event.button === 4) {
        event.preventDefault();
        goForwardRef.current();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      // 입력칸에서는 화살표가 커서를 옮기는 키다. 글을 쓰는 중에는 화면을 바꾸지 않는다.
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (event.key === "ArrowLeft") goBackRef.current();
      else goForwardRef.current();
    };
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!projectPath) return;

    let active = true;
    setSnapshot(null);
    setSelection({ kind: "structure" });
    setHistory([]);
    setFuture([]);
    setFolderPath("");
    setError("");

    void window.devdesk.projects.codeMap(projectPath).then(
      (result) => {
        if (active) setSnapshot(result);
      },
      (reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof Error ? reason.message : "프로젝트를 분석하지 못했습니다.",
        );
      },
    );

    return () => {
      active = false;
    };
  }, [projectPath]);

  const cycles = useMemo(
    () =>
      snapshot
        ? findCycles(
            snapshot.nodes.map((node) => node.id),
            snapshot.edges,
          )
        : [],
    [snapshot],
  );
  const unused = useMemo(
    () => (snapshot ? findUnusedFiles(snapshot.nodes, snapshot.edges) : []),
    [snapshot],
  );
  const unusedCount = unused.reduce((sum, issue) => sum + issue.nodeIds.length, 0);
  const cycleFileCount = new Set(cycles.flatMap((issue) => issue.nodeIds)).size;
  const unusedFileIds = useMemo(
    () => new Set(unused.flatMap((issue) => issue.nodeIds)),
    [unused],
  );

  const selectedFile =
    selection.kind === "file"
      ? snapshot?.nodes.find((node) => node.id === selection.id)
      : undefined;

  // 폴더 구조에서 문제가 있는 폴더와 순환 선을 표시하기 위한 전체 목록
  // 빨간 점은 순환만, 빈 네모는 고립만 가리킨다. 한 집합에 섞으면 두 기호가 같은 말을 한다.
  const { cycleFileIds, allIssueEdgeKeys } = useMemo(
    () => ({
      cycleFileIds: new Set(cycles.flatMap(issueNodeIds)),
      allIssueEdgeKeys: new Set(cycles.flatMap(issueEdges).map(edgeKey)),
    }),
    [cycles],
  );

  const folderLevel = useMemo<FolderLevel | null>(
    () =>
      snapshot && selection.kind === "structure"
        ? buildFolderLevel(
            snapshot.nodes,
            snapshot.edges,
            folderPath,
            cycleFileIds,
            allIssueEdgeKeys,
            unusedFileIds,
          )
        : null,
    [snapshot, selection, folderPath, cycleFileIds, allIssueEdgeKeys, unusedFileIds],
  );

  // 고립 파일은 들어오는 선이 없어서 그래프로 그릴 게 없다. 목록으로만 본다.
  const graph = useMemo<GraphView | null>(() => {
    if (!snapshot) return null;
    if (selection.kind === "cycles") return issueGraph(snapshot, cycles);
    if (selection.kind === "unused") return null;
    if (selection.kind === "file")
      return buildCodeMapView(snapshot, "focus", selection.id, "all", true);
    return folderLevel?.view ?? null;
  }, [snapshot, selection, cycles, folderLevel]);

  const issueEdgeKeys = useMemo(
    () =>
      folderLevel
        ? folderLevel.issueEdgeKeys
        : new Set(selection.kind === "cycles" ? cycles.flatMap(issueEdges).map(edgeKey) : []),
    [selection, cycles, folderLevel],
  );

  if (!projectPath)
    return (
      <EmptyState
        message="프로젝트 폴더가 없어요."
        hint="프로젝트를 등록할 때 폴더를 골라 주세요."
      />
    );
  if (error)
    return (
      <div role="alert">
        <EmptyState message="프로젝트를 분석하지 못했어요." hint={error} />
      </div>
    );
  if (!snapshot)
    return (
      <div role="status">
        <LoadingState
          message="프로젝트 파일을 분석하는 중이에요"
          hint="파일이 많으면 몇 초 걸려요"
        />
      </div>
    );
  if (snapshot.nodes.length === 0)
    return (
      <EmptyState
        message="분석할 소스 파일이 없어요."
        hint="ts, tsx, js, jsx, java 파일을 읽어요."
      />
    );

  const languages = languageSummary(snapshot);
  const runtimeEdgeCount = snapshot.edges.filter((edge) => edge.relation !== "type").length;

  /** 화면을 옮길 때마다 지금 화면을 이력에 쌓는다. 같은 화면이면 쌓지 않는다. */
  const navigate = (next: Partial<Place>) => {
    const target: Place = {
      selection: next.selection ?? selection,
      folderPath: next.folderPath ?? folderPath,
    };
    if (JSON.stringify(target) === JSON.stringify({ selection, folderPath })) return;
    setHistory((list) => [...list, { selection, folderPath }].slice(-50));
    // 새로 이동하면 앞으로 갈 이력은 지운다. 브라우저와 같다.
    setFuture([]);
    setListExpanded(false);
    setPickedEdge(null);
    setSelection(target.selection);
    setFolderPath(target.folderPath);
  };
  const moveTo = (place: Place) => {
    setListExpanded(false);
    setPickedEdge(null);
    setSelection(place.selection);
    setFolderPath(place.folderPath);
  };
  const goBack = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory(history.slice(0, -1));
    setFuture([{ selection, folderPath }, ...future].slice(0, 50));
    moveTo(previous);
  };
  const goForward = () => {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setHistory([...history, { selection, folderPath }].slice(-50));
    moveTo(next);
  };
  goBackRef.current = goBack;
  goForwardRef.current = goForward;
  const select = (next: Selection) => navigate({ selection: next });
  const openFile = (id: string) => navigate({ selection: { kind: "file", id } });
  const onGraphSelect = (id: string) => {
    if (id.startsWith("module:"))
      navigate({
        selection: { kind: "structure" },
        folderPath: id.slice("module:".length),
      });
    else openFile(id);
  };

  const findFile = (event: FormEvent) => {
    event.preventDefault();
    const query = fileQuery.trim().toLowerCase();
    if (!query) return;
    const match =
      snapshot.nodes.find((node) => node.path.toLowerCase() === query) ??
      snapshot.nodes.find((node) => node.path.toLowerCase().endsWith(query)) ??
      snapshot.nodes.find((node) => node.path.toLowerCase().includes(query));
    if (match) {
      openFile(match.id);
      setFileQuery("");
    }
  };

  // 폴더 사이 선을 누르면 그 선으로 묶인 실제 파일 관계를 펼친다.
  const pickedPairs =
    folderLevel && pickedEdge
      ? snapshot.edges.filter(
          (edge) =>
            `${folderLevel.view.representativeByFile.get(edge.source)}->${folderLevel.view.representativeByFile.get(edge.target)}` ===
            pickedEdge,
        )
      : [];
  const pickedLabel = (() => {
    if (!folderLevel || !pickedEdge) return "";
    const nameOf = (id: string) =>
      folderLevel.view.nodes.find((node) => node.id === id)?.name ?? id;
    const [from, to] = pickedEdge.split("->");
    return `${nameOf(from)} → ${nameOf(to)}`;
  })();

  const issueRows = selection.kind === "cycles" ? cycles.flatMap((issue) => issue.nodeIds) : [];
  const shownRows = listExpanded ? issueRows : issueRows.slice(0, ISSUE_LIST_LIMIT);

  const viewTitle =
    selection.kind === "cycles"
      ? `순환 참조 ${cycles.length}건`
      : selection.kind === "unused"
        ? `고립 파일 ${unusedCount}개`
        : selectedFile
          ? selectedFile.name
          : "폴더 구조";
  const viewDesc =
    selection.kind === "cycles"
      ? "실행 중에 서로를 참조하는 파일이에요. 하나를 고치면 나머지도 함께 확인해야 해요. 타입만 가져오는 import 는 컴파일 후 사라지므로 순환으로 보지 않아요."
      : selection.kind === "unused"
        ? "어디서도 가져오지 않는 파일이에요. 진입점, 테스트, 설정 파일, 타입으로만 쓰이는 파일은 뺐어요. 프레임워크가 이름으로 부르는 파일일 수 있으니 지우기 전에 확인하세요."
        : selectedFile
          ? `${selectedFile.path}${selectedFile.entryReason ? ` (${selectedFile.entryReason})` : ""}. 이 파일을 고치면 영향받을 수 있는 파일까지 보여줘요.`
          : "폴더를 누르면 안으로 들어가요. 폴더끼리의 순환은 빨간 선으로, 한 폴더 안에서 도는 순환은 빨간 점으로 보여요.";

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Code map</h2>
      </header>

      <div className={styles.statRow}>
        <div>
          <p className={styles.statLabel}>Files</p>
          <p className={styles.statValue}>{snapshot.nodes.length}</p>
          <p className={styles.statSub}>
            {[
              languages.java ? `Java ${languages.java}` : "",
              languages.script ? `TS/JS ${languages.script}` : "",
              languages.other ? `기타 ${languages.other}` : "",
            ]
              .filter(Boolean)
              .join(" / ")}
          </p>
        </div>
        <div>
          <p className={styles.statLabel}>Edges</p>
          <p className={styles.statValue}>{snapshot.edges.length}</p>
          <p className={styles.statSub}>런타임 {runtimeEdgeCount}</p>
        </div>
        {/* 찾은 게 없으면 칸을 아예 두지 않는다. 0 을 띄우면 매번 읽어야 할 숫자만 는다. */}
        {cycles.length > 0 && (
          <button
            type="button"
            aria-pressed={selection.kind === "cycles"}
            className={selection.kind === "cycles" ? styles.statLinkActive : styles.statLink}
            onClick={() => select({ kind: "cycles" })}
          >
            <span className={styles.statLabel}>순환 참조</span>
            <span className={styles.statValueIssue}>{cycles.length}</span>
            <span className={styles.statSub}>파일 {cycleFileCount}개</span>
          </button>
        )}
        {unusedCount > 0 && (
          <button
            type="button"
            aria-pressed={selection.kind === "unused"}
            className={selection.kind === "unused" ? styles.statLinkActive : styles.statLink}
            onClick={() => select({ kind: "unused" })}
          >
            <span className={styles.statLabel}>고립 파일</span>
            <span className={styles.statValue}>{unusedCount}</span>
            <span className={styles.statSub}>폴더 {unused.length}곳</span>
          </button>
        )}
      </div>

      <div className={styles.searchRow}>
        {snapshot.partial && (
          <span className={styles.headerNote}>
            일부 파일은 크기나 접근 제한으로 읽지 못했어요
          </span>
        )}
        <form className={styles.findForm} onSubmit={findFile}>
          <input
            list="code-map-files"
            className={styles.input}
            value={fileQuery}
            onChange={(event) => setFileQuery(event.target.value)}
            placeholder="파일 찾기"
            aria-label="영향 범위를 볼 파일 찾기"
          />
          <datalist id="code-map-files">
            {snapshot.nodes.map((node) => (
              <option key={node.id} value={node.path} />
            ))}
          </datalist>
        </form>
      </div>

      <section className={styles.main} aria-live="polite">
        <div className={styles.mainHead}>
          <h3 className={styles.mainTitle}>{viewTitle}</h3>
          {graph && (
            <span className={styles.mainMeta}>
              {graph.nodes.length}개 표시
              {graph.hiddenCount > 0 ? `, ${graph.hiddenCount}개 더 있음` : ""}
            </span>
          )}
        </div>
        <p className={styles.mainDesc}>{viewDesc}</p>

        {!graph && (
          <div className={styles.backRow}>
            <button
              type="button"
              className={styles.graphBack}
              onClick={goBack}
              disabled={history.length === 0}
              aria-label="뒤로"
              title="뒤로 (←)"
            >
              <Icon name="chevronLeft" size={9} />
            </button>
            <button
              type="button"
              className={styles.navLink}
              onClick={() => select({ kind: "structure" })}
            >
              폴더 구조로
            </button>
            <span className={styles.hintLine}>
              들어오는 선이 없어서 그래프로 그릴 관계가 없어요.
            </span>
          </div>
        )}

        {graph && (
          <>
            <div className={folderLevel ? styles.graphFrameTall : styles.graphFrame}>
              <div className={styles.graphNav}>
                <button
                  type="button"
                  className={styles.graphBack}
                  onClick={goBack}
                  disabled={history.length === 0}
                  aria-label="뒤로"
                  title="뒤로 (←)"
                >
                  <Icon name="chevronLeft" size={9} />
                </button>
                <button
                  type="button"
                  className={styles.graphBack}
                  onClick={goForward}
                  disabled={future.length === 0}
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
                    onClick={() => select({ kind: "structure" })}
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
                          {index > 0 && <span className={styles.crumbSep}>/</span>}
                          {last ? (
                            <span className={styles.crumbCurrent} aria-current="page">
                              {crumb.label}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className={styles.crumbLink}
                              onClick={() => navigate({ folderPath: crumb.path })}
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
              <CodeMapGraph
                // 보는 화면이 바뀌면 새로 그려서 처음부터 전체가 보이게 맞춘다.
                key={
                  selection.kind === "structure"
                    ? `structure:${folderLevel?.folder ?? ""}`
                    : selection.kind === "file"
                      ? `file:${selection.id}`
                      : selection.kind
                }
                nodes={graph.nodes}
                edges={graph.edges}
                selectedId={selectedFile?.id ?? null}
                highlightIds={
                  selectedFile
                    ? graph.nodes.map((node) => node.id).filter((id) => id !== selectedFile.id)
                    : []
                }
                focusNodeId={null}
                zoom={0.9}
                onSelect={onGraphSelect}
                issueEdgeKeys={issueEdgeKeys}
                fitAll
                minFitZoom={folderLevel ? 0.3 : 0.6}
                edgeType={folderLevel ? "default" : "smoothstep"}
                onEdgeSelect={
                  folderLevel
                    ? (key) => setPickedEdge((current) => (current === key ? null : key))
                    : undefined
                }
                selectedEdgeKey={pickedEdge}
              />
            </div>
            <p className={styles.legend}>
              <span className={styles.legendSolid} /> 런타임 의존
              <span className={styles.legendDashed} /> 타입 의존
              {(selection.kind === "cycles" || (folderLevel && cycles.length > 0)) && (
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
          </>
        )}

        {folderLevel &&
          (pickedEdge ? (
            <div className={styles.issueFiles}>
              <p className={styles.pairHead}>
                {pickedLabel} <span>파일 관계 {pickedPairs.length}개</span>
              </p>
              <ul>
                {pickedPairs.map((edge) => (
                  <li key={edgeKey(edge)}>
                    <button
                      type="button"
                      className={styles.fileRow}
                      onClick={() => openFile(edge.source)}
                      title={`${edge.source} → ${edge.target}`}
                    >
                      <span>{fileName(edge.source)}</span>
                      <span className={styles.fileRowArrow}>→ {fileName(edge.target)}</span>
                      <span
                        className={
                          allIssueEdgeKeys.has(edgeKey(edge))
                            ? styles.relationTagIssue
                            : styles.relationTag
                        }
                      >
                        {allIssueEdgeKeys.has(edgeKey(edge)) ? "순환 참조, " : ""}
                        {RELATION_LABELS[edge.relation]}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className={styles.hintLine}>선을 누르면 어떤 파일끼리 이어졌는지 보여줘요.</p>
          ))}

        {issueRows.length > 0 && (
          <div className={styles.issueFiles}>
            <ul>
              {shownRows.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    className={styles.fileRow}
                    onClick={() => openFile(id)}
                  >
                    <span>{id}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ShowMoreButton
              expanded={listExpanded}
              hiddenCount={issueRows.length - shownRows.length}
              onToggle={() => setListExpanded((open) => !open)}
            />
          </div>
        )}

        {selection.kind === "unused" &&
          unused.map((issue) => (
            <div key={issue.id} className={styles.issueFiles}>
              <p className={styles.folderHead}>
                {issue.folder || "루트"} <span>{issue.nodeIds.length}개</span>
              </p>
              <ul>
                {issue.nodeIds.map((id) => (
                  <li key={id}>
                    <button
                      type="button"
                      className={styles.fileRow}
                      onClick={() => openFile(id)}
                      title={id}
                    >
                      <span>{fileName(id)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        {selectedFile && (
          <FileDependencies
            node={selectedFile}
            nodes={snapshot.nodes}
            edges={snapshot.edges}
            projectPath={projectPath}
            onSelect={openFile}
          />
        )}
      </section>
    </div>
  );
}

export default CodeMapPage;
