import assert from "node:assert/strict";
import test from "node:test";
import { buildFolderLevel, folderCrumbs, resolveFolder, shortFolderLabel } from "./buildFolderLevel.ts";

const file = (path) => ({ id: path, path, name: path.split("/").at(-1), type: "class", x: 0, y: 0 });
const edge = (source, target, relation = "import") => ({ source, target, relation });
const J = "backend/src/main/java/com/shop";
const nodes = [
  file(`${J}/App.java`),
  file(`${J}/auth/controller/AuthController.java`),
  file(`${J}/auth/service/AuthService.java`),
  file(`${J}/user/repository/UserRepository.java`),
  file(`${J}/user/entity/User.java`),
  file("frontend/src/main.tsx"),
  file("frontend/src/types.ts"),
];

test("하위 폴더가 하나뿐인 단계는 건너뛴다", () => {
  assert.equal(resolveFolder(nodes, "backend"), J);
  assert.equal(resolveFolder(nodes, `${J}/auth`), `${J}/auth`);
  assert.equal(resolveFolder(nodes, ""), "");
});

test("경로는 멈추는 단계만 보여준다", () => {
  assert.deepEqual(
    folderCrumbs(nodes, `${J}/auth`).map((crumb) => crumb.label),
    ["전체", J, "auth"],
  );
});

test("한 단계의 하위 폴더와 파일을 그리고, 폴더 사이 선을 세어 묶는다", () => {
  const level = buildFolderLevel(
    nodes,
    [
      edge(`${J}/auth/controller/AuthController.java`, `${J}/user/repository/UserRepository.java`, "field"),
      edge(`${J}/auth/service/AuthService.java`, `${J}/user/repository/UserRepository.java`, "field"),
      edge(`${J}/auth/controller/AuthController.java`, `${J}/auth/service/AuthService.java`),
      edge(`${J}/App.java`, `${J}/auth/service/AuthService.java`),
    ],
    "backend",
    new Set([`${J}/auth/controller/AuthController.java`]),
    new Set([`${J}/auth/controller/AuthController.java->${J}/user/repository/UserRepository.java`]),
  );
  assert.equal(level.folder, J);
  assert.deepEqual(level.view.nodes.map((node) => node.name), ["auth", "user", "App.java"]);
  const authToUser = level.view.edges.find((e) => e.source === `module:${J}/auth`);
  assert.equal(authToUser.count, 2, "auth 안쪽 선 2개가 한 선으로 묶인다");
  assert.equal(level.view.edges.length, 2, "같은 폴더 안 선은 그리지 않는다");
  assert.ok(level.view.nodes.find((n) => n.name === "auth").hasIssue);
  assert.ok(!level.view.nodes.find((n) => n.name === "user").hasIssue);
  assert.deepEqual([...level.issueEdgeKeys], [`module:${J}/auth->module:${J}/user`]);
});

test("타입만 오가는 폴더 사이 선은 점선(type)으로 남긴다", () => {
  const level = buildFolderLevel(
    [file("a/x.ts"), file("a/y.ts"), file("b/z.ts"), file("c/w.ts")],
    [edge("a/x.ts", "b/z.ts", "type"), edge("a/y.ts", "b/z.ts", "type"), edge("a/x.ts", "c/w.ts", "type"), edge("a/y.ts", "c/w.ts")],
    "",
  );
  const rel = (target) => level.view.edges.find((e) => e.target === target).relation;
  assert.equal(rel("module:b"), "type");
  assert.equal(rel("module:c"), "import");
});

test("상한을 넘으면 관계가 많은 항목만 남기고 숨긴 수를 센다", () => {
  const many = Array.from({ length: 15 }, (_, i) => file(`f${String(i).padStart(2, "0")}/a.ts`));
  const level = buildFolderLevel(many, [edge("f14/a.ts", "f13/a.ts")], "", new Set(), new Set(), new Set(), 12);
  assert.equal(level.view.nodes.length, 12);
  assert.equal(level.view.hiddenCount, 3);
  assert.ok(level.view.nodes.some((n) => n.name === "f14"), "관계가 있는 폴더가 먼저 남는다");
});

test("건너뛴 단계가 긴 폴더 이름은 처음과 끝만 남긴다", () => {
  assert.equal(shortFolderLabel("auth"), "auth");
  assert.equal(shortFolderLabel("src/pages"), "src/pages");
  assert.equal(shortFolderLabel("main/java/com/shop"), "main/…/shop");
});

test("고립 파일이 든 폴더는 빨간 점이 아니라 속을 비운다", () => {
  const tree = [file("src/dto/Unused.ts"), file("src/service/Used.ts")];
  const level = buildFolderLevel(
    tree,
    [],
    "src",
    new Set(["src/dto/Unused.ts"]),
    new Set(),
    new Set(["src/dto/Unused.ts"]),
  );
  const dto = level.view.nodes.find((item) => item.name === "dto");
  const service = level.view.nodes.find((item) => item.name === "service");
  assert.equal(dto.hasUnused, true);
  assert.equal(service.hasUnused, false, "쓰이는 파일만 든 폴더는 비우지 않는다");
});

test("폴더 안에서 이어지지 않은 파일은 그래프에서 빼고 까닭을 적는다", () => {
  const tree = [
    file("src/a.py"),
    file("src/config.py"),
    file("src/inspect.py"),
    file("src/Legacy.java"),
    file("src/server.go"),
    { ...file("src/export.py"), entryReason: "직접 실행하는 파일" },
    file("main.py"),
  ];
  const level = buildFolderLevel(
    tree,
    [edge("src/a.py", "src/config.py"), edge("main.py", "src/inspect.py")],
    "src",
    new Set(),
    new Set(),
    new Set(["src/Legacy.java"]),
  );
  assert.deepEqual(level.view.nodes.map((item) => item.name), ["a.py", "config.py"]);
  assert.deepEqual(Object.fromEntries(level.unlinked.map((item) => [item.name, item.reason])), {
    "inspect.py": "폴더 밖에서 사용",
    "Legacy.java": "고립 파일",
    "server.go": "관계를 읽지 못하는 언어",
    "export.py": "직접 실행하는 파일",
  });
});
