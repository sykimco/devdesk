import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { CodeMapSnapshot, DependencyRule } from "../../shared/types/codeMap";
import { EmptyState, Icon } from "../../shared/components/ui";
import { ShowMoreButton } from "../../shared/components/ShowMoreButton/ShowMoreButton";
import CodeMapGraph, { edgeKey } from "./components/CodeMapGraph";
import FileDependencies, { RELATION_LABELS } from "./components/FileDependencies";
import { buildCodeMapView, type GraphView } from "./buildCodeMapView";
import { buildFolderLevel, type FolderLevel } from "./buildFolderLevel";
import {
  isCheckedFile,
  issueEdges,
  issueNodeIds,
  runHealthChecks,
  type HealthIssue,
} from "./healthChecks";
import styles from "./HealthPage.module.css";

/** 문제 하나의 그래프에 그리는 파일 수 상한. 넘으면 아래 목록으로 본다. */
const ISSUE_GRAPH_LIMIT = 12;
/** 문제 파일 목록을 처음에 보여주는 줄 수 */
const ISSUE_LIST_LIMIT = 10;

/** 뒤로 가기에 쓰는 한 화면의 상태 */
type Place = { selection: Selection; folderPath: string };

type Selection =
  | { kind: "issue"; id: string }
  | { kind: "file"; id: string }
  | { kind: "structure" };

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

function issueTitle(issue: HealthIssue): string {
  if (issue.kind === "cycle")
    return issue.nodeIds.length === 2
      ? `${fileName(issue.nodeIds[0])} ↔ ${fileName(issue.nodeIds[1])}`
      : `${fileName(issue.nodeIds[0])} 외 ${issue.nodeIds.length - 1}개`;
  if (issue.kind === "rule") return `${issue.rule.from} → ${issue.rule.to}`;
  return `${issue.folder || "루트"} ${issue.nodeIds.length}개`;
}

function issueDescription(issue: HealthIssue): string {
  if (issue.kind === "cycle")
    return `${issue.nodeIds.length}개 파일이 실행 중에 서로를 참조해요. 하나를 고치면 나머지도 함께 확인해야 해요. 타입만 가져오는 import 는 순환으로 보지 않아요.`;
  if (issue.kind === "rule")
    return `${issue.rule.from} 폴더의 파일이 ${issue.rule.to} 폴더의 파일을 ${issue.edges.length}곳에서 직접 써요. 빨간 선이 규칙을 어긴 관계예요.`;
  return "어디서도 가져오지 않는 파일이에요. 진입점, 테스트, 설정 파일, 타입으로만 쓰이는 파일은 뺐어요. 프레임워크가 이름으로 부르는 파일일 수 있으니 지우기 전에 확인하세요.";
}

function issueGraph(snapshot: CodeMapSnapshot, issue: HealthIssue): GraphView {
  const ids = issueNodeIds(issue);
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

function HealthPage({
  projectId,
  projectPath,
}: {
  projectId: string;
  projectPath?: string;
}) {
  const [snapshot, setSnapshot] = useState<CodeMapSnapshot | null>(null);
  const [rules, setRules] = useState<DependencyRule[]>([]);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<Selection | null>(null);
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
  const [ruleFrom, setRuleFrom] = useState("");
  const [ruleTo, setRuleTo] = useState("");
  const [ruleError, setRuleError] = useState("");
  const [fileQuery, setFileQuery] = useState("");
  const [listExpanded, setListExpanded] = useState(false);

  useEffect(() => {
    if (!projectPath) return;
    let active = true;
    setSnapshot(null);
    setSelection(null);
    setHistory([]);
    setFuture([]);
    setFolderPath("");
    setError("");
    Promise.all([
      window.devdesk.projects.codeMap(projectPath),
      window.devdesk.rules.list(projectId),
    ]).then(
      ([result, savedRules]) => {
        if (!active) return;
        setSnapshot(result);
        setRules(savedRules);
      },
      (reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error ? reason.message : "프로젝트를 분석하지 못했습니다.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [projectId, projectPath]);

  const issues = useMemo(
    () => (snapshot ? runHealthChecks(snapshot.nodes, snapshot.edges, rules) : []),
    [snapshot, rules],
  );

  // 처음 열면 첫 문제를, 문제가 없으면 폴더 구조를 보여준다.
  // 규칙을 지워 고른 문제가 사라져도 같은 방식으로 다시 고른다.
  const current: Selection | null = useMemo(() => {
    if (!snapshot) return null;
    if (selection?.kind === "issue" && !issues.some((issue) => issue.id === selection.id))
      return issues[0] ? { kind: "issue", id: issues[0].id } : { kind: "structure" };
    if (selection) return selection;
    return issues[0] ? { kind: "issue", id: issues[0].id } : { kind: "structure" };
  }, [snapshot, selection, issues]);

  const selectedIssue =
    current?.kind === "issue" ? issues.find((issue) => issue.id === current.id) : undefined;
  const selectedFile =
    current?.kind === "file"
      ? snapshot?.nodes.find((node) => node.id === current.id)
      : undefined;

  // 폴더 구조에서 빨간 점과 빨간 선을 찍기 위한 문제 파일과 문제 선 전체
  const { issueFileIds, allIssueEdgeKeys } = useMemo(
    () => ({
      issueFileIds: new Set(issues.flatMap(issueNodeIds)),
      allIssueEdgeKeys: new Set(issues.flatMap(issueEdges).map(edgeKey)),
    }),
    [issues],
  );

  const folderLevel = useMemo<FolderLevel | null>(
    () =>
      snapshot && current?.kind === "structure"
        ? buildFolderLevel(snapshot.nodes, snapshot.edges, folderPath, issueFileIds, allIssueEdgeKeys)
        : null,
    [snapshot, current, folderPath, issueFileIds, allIssueEdgeKeys],
  );

  const graph = useMemo<GraphView | null>(() => {
    if (!snapshot || !current) return null;
    if (selectedIssue) return issueGraph(snapshot, selectedIssue);
    if (current.kind === "file")
      return buildCodeMapView(snapshot, "focus", current.id, "all", true);
    return folderLevel?.view ?? null;
  }, [snapshot, current, selectedIssue, folderLevel]);

  const issueEdgeKeys = useMemo(
    () =>
      folderLevel
        ? folderLevel.issueEdgeKeys
        : new Set(selectedIssue ? issueEdges(selectedIssue).map(edgeKey) : []),
    [selectedIssue, folderLevel],
  );

  if (!projectPath)
    return <EmptyState message="프로젝트 폴더가 없어요." hint="프로젝트를 등록할 때 폴더를 골라 주세요." />;
  if (error)
    return (
      <div role="alert">
        <EmptyState message="프로젝트를 분석하지 못했어요." hint={error} />
      </div>
    );
  if (!snapshot || !current || !graph)
    return (
      <div role="status">
        <EmptyState message="프로젝트 파일을 분석하는 중이에요." />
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
  const groups = [
    { title: "순환 참조", kind: "cycle", icon: "refresh" },
    { title: "규칙 위반", kind: "rule", icon: "error" },
    { title: "안 쓰는 파일", kind: "unused", icon: "fileOff" },
  ] as const;

  /** 화면을 옮길 때마다 지금 화면을 이력에 쌓는다. 같은 화면이면 쌓지 않는다. */
  const navigate = (next: Partial<Place>) => {
    const target: Place = {
      selection: next.selection ?? current,
      folderPath: next.folderPath ?? folderPath,
    };
    if (JSON.stringify(target) === JSON.stringify({ selection: current, folderPath })) return;
    setHistory((list) => [...list, { selection: current, folderPath }].slice(-50));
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
    setFuture([{ selection: current, folderPath }, ...future].slice(0, 50));
    moveTo(previous);
  };
  const goForward = () => {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setHistory([...history, { selection: current, folderPath }].slice(-50));
    moveTo(next);
  };
  goBackRef.current = goBack;
  goForwardRef.current = goForward;
  const select = (next: Selection) => navigate({ selection: next });
  const openFile = (id: string) => navigate({ selection: { kind: "file", id } });
  const onGraphSelect = (id: string) => {
    if (id.startsWith("module:"))
      navigate({ selection: { kind: "structure" }, folderPath: id.slice("module:".length) });
    else openFile(id);
  };

  const addRule = async (event: FormEvent) => {
    event.preventDefault();
    setRuleError("");
    try {
      const created = await window.devdesk.rules.create(projectId, ruleFrom, ruleTo);
      setRules((list) => [...list, created]);
      setRuleFrom("");
      setRuleTo("");
      select({ kind: "issue", id: `rule:${created.id}` });
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "규칙을 저장하지 못했습니다.";
      // IPC 를 건너온 오류는 "Error invoking remote method ..." 가 앞에 붙는다.
      setRuleError(message.replace(/^Error invoking remote method '[^']+': (Error: )?/, ""));
    }
  };
  const deleteRule = async (ruleId: string) => {
    setRuleError("");
    try {
      await window.devdesk.rules.delete(projectId, ruleId);
      setRules((list) => list.filter((rule) => rule.id !== ruleId));
    } catch {
      setRuleError("규칙을 지우지 못했습니다.");
    }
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

  const issueRows: { key: string; open: string; text: string; target?: string; relation?: string }[] =
    !selectedIssue
      ? []
      : selectedIssue.kind === "rule"
        ? selectedIssue.edges.map((edge) => ({
            key: edgeKey(edge),
            open: edge.source,
            text: edge.source,
            target: fileName(edge.target),
            relation: RELATION_LABELS[edge.relation],
          }))
        : issueNodeIds(selectedIssue).map((id) => ({ key: id, open: id, text: id }));
  const shownRows = listExpanded ? issueRows : issueRows.slice(0, ISSUE_LIST_LIMIT);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Dependency health</h2>
        {snapshot.partial && (
          <span className={styles.headerNote}>
            일부 파일은 크기나 접근 제한으로 읽지 못했어요
          </span>
        )}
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
          <p className={styles.statSub}>타입 제외 {runtimeEdgeCount}</p>
        </div>
        <div>
          <p className={styles.statLabel}>Issues</p>
          <p className={issues.length ? styles.statValueIssue : styles.statValue}>
            {issues.length}
          </p>
          <p className={styles.statSub}>규칙 {rules.length}개 기준</p>
        </div>
      </div>

      <div className={styles.body}>
        <nav className={styles.side} aria-label="검사 결과">
          {groups.map((group) => {
            const items = issues.filter((issue) => issue.kind === group.kind);
            return (
              <section key={group.kind} className={styles.group}>
                <h3 className={styles.groupTitle}>
                  {group.title}
                  <span className={items.length ? styles.groupCountIssue : styles.groupCount}>
                    {items.length}
                  </span>
                </h3>
                {items.length === 0 ? (
                  <p className={styles.mutedLine}>
                    {group.kind === "rule" && rules.length === 0 ? "규칙이 없어요" : "없어요"}
                  </p>
                ) : (
                  items.map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      aria-pressed={current.kind === "issue" && current.id === issue.id}
                      className={
                        current.kind === "issue" && current.id === issue.id
                          ? styles.itemActive
                          : styles.item
                      }
                      onClick={() => select({ kind: "issue", id: issue.id })}
                      title={issueTitle(issue)}
                    >
                      <Icon name={group.icon} size={13} />
                      <span>{issueTitle(issue)}</span>
                    </button>
                  ))
                )}
              </section>
            );
          })}

          <section className={styles.group}>
            <h3 className={styles.groupTitle}>보기</h3>
            <button
              type="button"
              aria-pressed={current.kind === "structure"}
              className={current.kind === "structure" ? styles.itemActive : styles.item}
              onClick={() => select({ kind: "structure" })}
            >
              <Icon name="graph" size={13} />
              <span>폴더 구조</span>
            </button>
            <form className={styles.findForm} onSubmit={findFile}>
              <input
                list="health-files"
                className={styles.input}
                value={fileQuery}
                onChange={(event) => setFileQuery(event.target.value)}
                placeholder="파일 찾기"
                aria-label="영향 범위를 볼 파일 찾기"
              />
              <datalist id="health-files">
                {snapshot.nodes.map((node) => (
                  <option key={node.id} value={node.path} />
                ))}
              </datalist>
            </form>
          </section>

          <section className={styles.group}>
            <h3 className={styles.groupTitle}>규칙</h3>
            {rules.map((rule) => (
              <div key={rule.id} className={styles.ruleRow}>
                <span className={styles.ruleText}>
                  {rule.from} ↛ {rule.to}
                </span>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={() => void deleteRule(rule.id)}
                  aria-label={`${rule.from} 에서 ${rule.to} 금지 규칙 지우기`}
                >
                  <Icon name="x" size={12} />
                </button>
              </div>
            ))}
            <form className={styles.ruleForm} onSubmit={(event) => void addRule(event)}>
              <input
                className={styles.input}
                value={ruleFrom}
                onChange={(event) => setRuleFrom(event.target.value)}
                placeholder="controller"
                aria-label="이 폴더의 파일이"
              />
              <span className={styles.ruleArrow}>↛</span>
              <input
                className={styles.input}
                value={ruleTo}
                onChange={(event) => setRuleTo(event.target.value)}
                placeholder="repository"
                aria-label="이 폴더의 파일을 쓰면 위반"
              />
              <button
                type="submit"
                className={styles.iconButton}
                disabled={!ruleFrom.trim() || !ruleTo.trim()}
                aria-label="규칙 추가"
              >
                <Icon name="plus" size={13} />
              </button>
            </form>
            {ruleError ? (
              <p className={styles.errorLine} role="alert">
                {ruleError}
              </p>
            ) : (
              <p className={styles.hintLine}>앞 폴더의 파일이 뒤 폴더의 파일을 쓰면 위반이에요.</p>
            )}
          </section>
        </nav>

        <section className={styles.main} aria-live="polite">
          <div className={styles.mainHead}>
            <h3 className={styles.mainTitle}>
              {selectedIssue
                ? issueTitle(selectedIssue)
                : selectedFile
                  ? selectedFile.name
                  : "폴더 구조"}
            </h3>
            <span className={styles.mainMeta}>
              {graph.nodes.length}개 표시
              {graph.hiddenCount > 0 ? `, ${graph.hiddenCount}개 더 있음` : ""}
            </span>
          </div>
          <p className={styles.mainDesc}>
            {selectedIssue
              ? issueDescription(selectedIssue)
              : selectedFile
                ? `${selectedFile.path}${selectedFile.entryReason ? ` (${selectedFile.entryReason})` : ""}. 이 파일을 고치면 영향받을 수 있는 파일까지 보여줘요.`
                : "폴더를 누르면 안으로 들어가요. 선의 숫자는 그 방향으로 쓰는 관계 수예요. 빨간 점은 안에 검사 문제가 있는 폴더예요."}
          </p>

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
              // 고른 항목이 바뀌면 새로 그려서 처음부터 전체가 보이게 맞춘다.
              key={
                current.kind === "structure"
                  ? `structure:${folderLevel?.folder ?? ""}`
                  : `${current.kind}:${current.id}`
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
            <span className={styles.legendSolid} /> 실제로 씀
            <span className={styles.legendDashed} /> 타입만
            {folderLevel && (
              <>
                <span className={styles.legendCount}>6</span> 이어진 파일 관계 수
              </>
            )}
            {selectedIssue && selectedIssue.kind !== "unused" && (
              <>
                <span className={styles.legendIssue} /> 문제
              </>
            )}
          </p>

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
                        <span className={allIssueEdgeKeys.has(edgeKey(edge)) ? styles.relationTagIssue : styles.relationTag}>
                          {allIssueEdgeKeys.has(edgeKey(edge)) ? "규칙 위반, " : ""}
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

          {selectedIssue && (
            <div className={styles.issueFiles}>
              <ul>
                {shownRows.map((row) => (
                  <li key={row.key}>
                    <button type="button" className={styles.fileRow} onClick={() => openFile(row.open)}>
                      <span>{row.text}</span>
                      {row.target && <span className={styles.fileRowArrow}>→ {row.target}</span>}
                      {row.relation && <span className={styles.relationTag}>{row.relation}</span>}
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

          {selectedFile && (
            <FileDependencies
              node={selectedFile}
              nodes={snapshot.nodes}
              edges={snapshot.edges}
              projectPath={projectPath}
              onSelect={openFile}
            />
          )}

          {!selectedIssue && !selectedFile && issues.length === 0 && (
            <EmptyState
              message="찾은 문제가 없어요."
              hint={rules.length ? "순환 참조, 규칙 위반, 안 쓰는 파일이 없어요." : "규칙을 추가하면 계층 위반도 검사해요."}
            />
          )}
        </section>
      </div>
    </div>
  );
}

export default HealthPage;
