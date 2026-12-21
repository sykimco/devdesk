const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(code, filename);
};

const {
  DependencyRuleRepository,
  normalizeRulePattern,
} = require("./dependencyRuleRepository.ts");

function createRepository() {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE projects (id TEXT PRIMARY KEY);
    CREATE TABLE dependency_rules (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      from_pattern TEXT NOT NULL,
      to_pattern TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    INSERT INTO projects (id) VALUES ('p1'), ('p2');
  `);
  return { db, repository: new DependencyRuleRepository(db) };
}

test("규칙 경로의 공백, 역슬래시, 앞뒤 슬래시를 정리한다", () => {
  assert.equal(normalizeRulePattern("  /controller/ "), "controller");
  assert.equal(normalizeRulePattern("src\\shared\\"), "src/shared");
  assert.equal(normalizeRulePattern(42), "");
});

test("프로젝트별로 규칙을 저장하고 읽는다", () => {
  const { db, repository } = createRepository();
  const rule = repository.create("p1", "/controller/", "repository");
  repository.create("p2", "shared", "pages");
  assert.equal(rule.from, "controller");
  assert.deepEqual(
    repository.list("p1").map((item) => [item.from, item.to]),
    [["controller", "repository"]],
  );
  db.close();
});

test("빈 경로, 같은 경로, 중복 규칙을 막는다", () => {
  const { db, repository } = createRepository();
  assert.throws(() => repository.create("p1", "  ", "repository"), /양쪽 경로/);
  assert.throws(() => repository.create("p1", "shared", "Shared"), /같은 경로/);
  repository.create("p1", "controller", "repository");
  assert.throws(() => repository.create("p1", "Controller/", "/repository"), /이미 있는/);
  assert.throws(() => repository.create("p1", "a".repeat(101), "b"), /100자/);
  db.close();
});

test("다른 프로젝트의 규칙은 지우지 않는다", () => {
  const { db, repository } = createRepository();
  const rule = repository.create("p1", "controller", "repository");
  repository.delete("p2", rule.id);
  assert.equal(repository.list("p1").length, 1);
  repository.delete("p1", rule.id);
  assert.equal(repository.list("p1").length, 0);
  db.close();
});

test("프로젝트를 지우면 규칙도 지워진다", () => {
  const { db, repository } = createRepository();
  repository.create("p1", "controller", "repository");
  db.exec("DELETE FROM projects WHERE id = 'p1'");
  assert.equal(repository.list("p1").length, 0);
  db.close();
});
