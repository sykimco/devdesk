import type { CodeEdge } from "../../shared/types/models";
import type { AnalyzedCodeNode, DependencyRule } from "../../shared/types/codeMap";

export type CycleIssue = {
  kind: "cycle";
  id: string;
  nodeIds: string[];
  edges: CodeEdge[];
};
export type RuleIssue = {
  kind: "rule";
  id: string;
  rule: DependencyRule;
  edges: CodeEdge[];
};
export type UnusedIssue = {
  kind: "unused";
  id: string;
  folder: string;
  nodeIds: string[];
};
export type HealthIssue = CycleIssue | RuleIssue | UnusedIssue;

/** 선을 읽을 수 있는 언어만 "안 쓰는 파일" 검사를 한다. 나머지는 선이 없어도 판단할 수 없다. */
const CHECKED_FILE = /\.(?:[cm]?[jt]sx?|java)$/i;

export function isCheckedFile(filePath: string): boolean {
  return CHECKED_FILE.test(filePath);
}

/** 타입만 가져오는 선은 컴파일 후 사라지므로 실행 중 순환을 만들지 않는다. */
function isRuntimeEdge(edge: CodeEdge): boolean {
  return edge.relation !== "type";
}

/** Tarjan 알고리즘으로 서로 닿는 파일 묶음(강한 연결 요소)을 찾고, 두 개 이상인 묶음만 순환으로 본다. */
export function findCycles(nodeIds: string[], edges: CodeEdge[]): CycleIssue[] {
  const known = new Set(nodeIds);
  const runtime = edges.filter(
    (edge) => isRuntimeEdge(edge) && known.has(edge.source) && known.has(edge.target),
  );
  const next = new Map<string, string[]>();
  for (const edge of runtime) {
    const targets = next.get(edge.source) ?? [];
    targets.push(edge.target);
    next.set(edge.source, targets);
  }

  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const groups: string[][] = [];
  let counter = 0;

  // 재귀 대신 명시적 스택을 써서 큰 프로젝트에서도 호출 스택이 넘치지 않게 한다.
  for (const start of [...known].sort()) {
    if (index.has(start)) continue;
    const work: { id: string; nextChild: number }[] = [{ id: start, nextChild: 0 }];
    index.set(start, counter);
    low.set(start, counter);
    counter += 1;
    stack.push(start);
    onStack.add(start);

    while (work.length) {
      const frame = work[work.length - 1];
      const children = next.get(frame.id) ?? [];
      if (frame.nextChild < children.length) {
        const child = children[frame.nextChild];
        frame.nextChild += 1;
        if (!index.has(child)) {
          index.set(child, counter);
          low.set(child, counter);
          counter += 1;
          stack.push(child);
          onStack.add(child);
          work.push({ id: child, nextChild: 0 });
        } else if (onStack.has(child)) {
          low.set(frame.id, Math.min(low.get(frame.id) ?? 0, index.get(child) ?? 0));
        }
        continue;
      }
      work.pop();
      const parent = work[work.length - 1];
      if (parent)
        low.set(parent.id, Math.min(low.get(parent.id) ?? 0, low.get(frame.id) ?? 0));
      if (low.get(frame.id) === index.get(frame.id)) {
        const group: string[] = [];
        let member: string | undefined;
        do {
          member = stack.pop();
          if (member === undefined) break;
          onStack.delete(member);
          group.push(member);
        } while (member !== frame.id);
        if (group.length > 1) groups.push(group.sort());
      }
    }
  }

  return groups
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map((group) => {
      const members = new Set(group);
      return {
        kind: "cycle" as const,
        id: `cycle:${group.join("|")}`,
        nodeIds: group,
        edges: runtime.filter(
          (edge) => members.has(edge.source) && members.has(edge.target),
        ),
      };
    });
}

/**
 * 규칙 경로가 파일의 폴더 경로 안에 이어서 나오면 일치한다.
 * "controller" 는 auth/controller/AuthController.java 와, "src/shared" 는 src/shared/ui/Button.tsx 와 맞는다.
 */
export function matchesPattern(filePath: string, pattern: string): boolean {
  const wanted = pattern.toLowerCase().split("/").filter(Boolean);
  if (wanted.length === 0) return false;
  const folders = filePath.toLowerCase().split("/").slice(0, -1);
  for (let start = 0; start + wanted.length <= folders.length; start += 1)
    if (wanted.every((segment, offset) => folders[start + offset] === segment)) return true;
  return false;
}

export function findRuleViolations(
  edges: CodeEdge[],
  rules: DependencyRule[],
): RuleIssue[] {
  return rules
    .map((rule) => ({
      kind: "rule" as const,
      id: `rule:${rule.id}`,
      rule,
      edges: edges.filter(
        (edge) =>
          matchesPattern(edge.source, rule.from) &&
          matchesPattern(edge.target, rule.to) &&
          !matchesPattern(edge.source, rule.to),
      ),
    }))
    .filter((issue) => issue.edges.length > 0);
}

/** 들어오는 선이 하나도 없는 파일. 타입으로만 쓰여도 쓰이는 것이고, 진입점은 뺀다. 폴더별로 묶는다. */
export function findUnusedFiles(
  nodes: AnalyzedCodeNode[],
  edges: CodeEdge[],
): UnusedIssue[] {
  const used = new Set(edges.map((edge) => edge.target));
  const byFolder = new Map<string, string[]>();
  for (const node of nodes) {
    if (!isCheckedFile(node.path) || node.entryReason || used.has(node.id)) continue;
    const folder = node.path.includes("/")
      ? node.path.slice(0, node.path.lastIndexOf("/"))
      : "";
    byFolder.set(folder, [...(byFolder.get(folder) ?? []), node.id]);
  }
  return [...byFolder.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([folder, nodeIds]) => ({
      kind: "unused" as const,
      id: `unused:${folder}`,
      folder,
      nodeIds: nodeIds.sort(),
    }));
}

export function runHealthChecks(
  nodes: AnalyzedCodeNode[],
  edges: CodeEdge[],
  rules: DependencyRule[],
): HealthIssue[] {
  return [
    ...findCycles(
      nodes.map((node) => node.id),
      edges,
    ),
    ...findRuleViolations(edges, rules),
    ...findUnusedFiles(nodes, edges),
  ];
}

/** 문제 하나에 걸린 파일. 그래프는 이 파일들만 그린다. */
export function issueNodeIds(issue: HealthIssue): string[] {
  if (issue.kind !== "rule") return issue.nodeIds;
  return [...new Set(issue.edges.flatMap((edge) => [edge.source, edge.target]))].sort();
}

/** 문제 하나에서 강조할 선. 안 쓰는 파일은 선이 없다. */
export function issueEdges(issue: HealthIssue): CodeEdge[] {
  return issue.kind === "unused" ? [] : issue.edges;
}
