import assert from "node:assert/strict";
import test from "node:test";
import {
  findCycles,
  findRuleViolations,
  findUnusedFiles,
  matchesPattern,
  runHealthChecks,
  issueNodeIds,
} from "./healthChecks.ts";

const edge = (source, target, relation = "import") => ({ source, target, relation });
const node = (path, entryReason) => ({
  id: path,
  path,
  name: path.split("/").at(-1),
  type: "class",
  x: 0,
  y: 0,
  lineCount: 1,
  modifiedAt: "2026-12-21T00:00:00.000Z",
  ...(entryReason ? { entryReason } : {}),
});
const rule = (from, to) => ({ id: `${from}-${to}`, projectId: "p", from, to, createdAt: "" });

test("순환 참조: 서로 닿는 파일 묶음을 찾는다", () => {
  const cycles = findCycles(
    ["a", "b", "c", "d"],
    [edge("a", "b"), edge("b", "c"), edge("c", "a"), edge("c", "d")],
  );
  assert.equal(cycles.length, 1);
  assert.deepEqual(cycles[0].nodeIds, ["a", "b", "c"]);
  assert.equal(cycles[0].edges.length, 3, "묶음 밖으로 나가는 c → d 는 빼고");
});

test("순환 참조: 타입만 가져오는 선은 순환이 아니다", () => {
  assert.deepEqual(findCycles(["a", "b"], [edge("a", "b"), edge("b", "a", "type")]), []);
  assert.equal(findCycles(["a", "b"], [edge("a", "b", "field"), edge("b", "a", "constructor")]).length, 1);
});

test("순환 참조: 순환이 없으면 빈 목록, 긴 사슬에서도 스택이 넘치지 않는다", () => {
  const ids = Array.from({ length: 5000 }, (_, i) => `f${String(i).padStart(4, "0")}`);
  const chain = ids.slice(1).map((id, i) => edge(ids[i], id));
  assert.deepEqual(findCycles(ids, chain), []);
  assert.equal(findCycles(ids, [...chain, edge(ids.at(-1), ids[0])])[0].nodeIds.length, 5000);
});

test("규칙 경로는 폴더 이름 단위로 맞춘다", () => {
  assert.ok(matchesPattern("auth/controller/AuthController.java", "controller"));
  assert.ok(matchesPattern("src/shared/ui/Button.tsx", "src/shared"));
  assert.ok(matchesPattern("src/Shared/ui/Button.tsx", "shared"), "대소문자 무시");
  assert.ok(!matchesPattern("src/controllers/A.ts", "controller"), "이름 일부만 같으면 아니다");
  assert.ok(!matchesPattern("src/controller.ts", "controller"), "파일 이름은 보지 않는다");
  assert.ok(!matchesPattern("src/a.ts", ""));
});

test("규칙 위반: from 이 to 를 쓰는 선만 잡는다", () => {
  const edges = [
    edge("auth/controller/AuthController.java", "user/repository/UserRepository.java", "field"),
    edge("auth/controller/AuthController.java", "auth/service/AuthService.java", "field"),
    edge("auth/service/AuthService.java", "user/repository/UserRepository.java", "field"),
    edge("src/shared/Table.tsx", "src/pages/admin/columns.ts", "type"),
  ];
  const issues = findRuleViolations(edges, [
    rule("controller", "repository"),
    rule("shared", "pages"),
    rule("service", "controller"),
  ]);
  assert.deepEqual(
    issues.map((issue) => [issue.rule.from, issue.edges.length]),
    [["controller", 1], ["shared", 1]],
    "위반이 없는 규칙은 목록에 안 나온다. 타입 import 도 방향 위반이다",
  );
});

test("안 쓰는 파일: 들어오는 선이 없고 진입점이 아닌 파일을 폴더별로 묶는다", () => {
  const nodes = [
    node("src/main.tsx", "앱 진입점"),
    node("src/app.tsx"),
    node("src/types.ts"),
    node("src/form/FormInput.tsx"),
    node("src/form/FormTextarea.tsx"),
    node("src/legacy.ts"),
    node("scripts/train.py"),
  ];
  const edges = [
    edge("src/main.tsx", "src/app.tsx"),
    edge("src/app.tsx", "src/types.ts", "type"),
  ];
  const issues = findUnusedFiles(nodes, edges);
  assert.deepEqual(
    issues.map((issue) => [issue.folder, issue.nodeIds]),
    [
      ["src", ["src/legacy.ts"]],
      ["src/form", ["src/form/FormInput.tsx", "src/form/FormTextarea.tsx"]],
    ],
    "타입으로만 쓰이는 파일, 진입점, 선을 못 읽는 Python 은 빼고",
  );
});

test("검사 결과는 순환, 규칙, 안 쓰는 파일 순서다", () => {
  const nodes = [node("a/controller/A.java"), node("a/repository/B.java")];
  const edges = [
    edge("a/controller/A.java", "a/repository/B.java", "field"),
    edge("a/repository/B.java", "a/controller/A.java"),
  ];
  const issues = runHealthChecks(nodes, edges, [rule("controller", "repository")]);
  assert.deepEqual(issues.map((issue) => issue.kind), ["cycle", "rule"]);
  assert.deepEqual(issueNodeIds(issues[1]), ["a/controller/A.java", "a/repository/B.java"]);
});
