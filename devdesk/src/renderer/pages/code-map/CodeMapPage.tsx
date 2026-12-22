import { useEffect, useMemo, useRef, useState } from "react";
import type { CodeMapSnapshot } from "../../shared/types/codeMap";
import { EmptyState } from "../../shared/components/ui";
import { edgeKey } from "./components/CodeMapGraph";
import { CodeMapGraphSection } from "./components/CodeMapGraphSection";
import { CodeMapStats } from "./components/CodeMapStats";
import { CodeMapSearch } from "./components/CodeMapSearch";
import FileDependencies from "./components/FileDependencies";
import { CodeMapFindings } from "./components/CodeMapFindings";
import { buildCodeMapView, type GraphView } from "./buildCodeMapView";
import { issueGraph } from "./issueGraph";
import { buildFolderLevel, type FolderLevel } from "./buildFolderLevel";
import {
  findCycles,
  findUnusedFiles,
  issueEdges,
  issueNodeIds,
} from "./healthChecks";
import { UnlinkedFiles } from "./components/UnlinkedFiles";
import styles from "./CodeMapPage.module.css";
import { LoadingState } from "../../shared/components/Spinner/Spinner";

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

function CodeMapPage({ projectPath }: { projectPath?: string }) {
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<Selection>({ kind: "structure" });
  const [folderPath, setFolderPath] = useState("");
  const [history, setHistory] = useState<Place[]>([]);
  const [future, setFuture] = useState<Place[]>([]);
  const [pickedEdge, setPickedEdge] = useState<string | null>(null);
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
          reason instanceof Error
            ? reason.message
            : "프로젝트를 분석하지 못했습니다.",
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
  const unusedCount = unused.reduce(
    (sum, issue) => sum + issue.nodeIds.length,
    0,
  );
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
    [
      snapshot,
      selection,
      folderPath,
      cycleFileIds,
      allIssueEdgeKeys,
      unusedFileIds,
    ],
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
        : new Set(
            selection.kind === "cycles"
              ? cycles.flatMap(issueEdges).map(edgeKey)
              : [],
          ),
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
        hint="ts, tsx, js, jsx, java, py 파일을 읽어요."
      />
    );

  /** 화면을 옮길 때마다 지금 화면을 이력에 쌓는다. 같은 화면이면 쌓지 않는다. */
  const navigate = (next: Partial<Place>) => {
    const target: Place = {
      selection: next.selection ?? selection,
      folderPath: next.folderPath ?? folderPath,
    };
    if (JSON.stringify(target) === JSON.stringify({ selection, folderPath }))
      return;
    setHistory((list) => [...list, { selection, folderPath }].slice(-50));
    // 새로 이동하면 앞으로 갈 이력은 지운다. 브라우저와 같다.
    setFuture([]);
    setPickedEdge(null);
    setSelection(target.selection);
    setFolderPath(target.folderPath);
  };
  const moveTo = (place: Place) => {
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
  const openFile = (id: string) =>
    navigate({ selection: { kind: "file", id } });
  const onGraphSelect = (id: string) => {
    if (id.startsWith("module:"))
      navigate({
        selection: { kind: "structure" },
        folderPath: id.slice("module:".length),
      });
    else openFile(id);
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

  const cycleFileIdsForList =
    selection.kind === "cycles" ? cycles.flatMap((issue) => issue.nodeIds) : [];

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

      <CodeMapStats
        snapshot={snapshot}
        cycles={cycles.length}
        cycleFileCount={cycleFileCount}
        unusedCount={unusedCount}
        unusedFolders={unused.length}
        selectionKind={selection.kind}
        onSelect={(kind) => select({ kind })}
      />
      <CodeMapSearch snapshot={snapshot} onOpenFile={openFile} />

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

        <CodeMapGraphSection
          graph={graph}
          folderLevel={folderLevel}
          selectionKind={selection.kind}
          selectionId={selection.kind === "file" ? selection.id : undefined}
          selectedFile={selectedFile}
          cycleCount={cycles.length}
          issueEdgeKeys={issueEdgeKeys}
          pickedEdge={pickedEdge}
          canGoBack={history.length > 0}
          canGoForward={future.length > 0}
          onBack={goBack}
          onForward={goForward}
          onStructure={() => select({ kind: "structure" })}
          onOpenFolder={(path) => navigate({ folderPath: path })}
          onSelect={onGraphSelect}
          onEdgeSelect={(key) =>
            setPickedEdge((current) => (current === key ? null : key))
          }
        />
        <UnlinkedFiles
          files={folderLevel?.unlinked ?? []}
          onOpenFile={openFile}
        />
        <CodeMapFindings
          key={`${selection.kind}:${folderPath}`}
          folderVisible={Boolean(folderLevel?.view.edges.length)}
          pickedEdge={pickedEdge}
          pickedLabel={pickedLabel}
          pickedPairs={pickedPairs}
          cycleEdgeKeys={allIssueEdgeKeys}
          cycleFileIds={cycleFileIdsForList}
          unused={unused}
          showUnused={selection.kind === "unused"}
          onOpenFile={openFile}
        />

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
