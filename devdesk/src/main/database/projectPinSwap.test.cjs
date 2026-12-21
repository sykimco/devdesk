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

const { ProjectRepository } = require("./projectRepository.ts");

function createRepository() {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, pinned_at TEXT);
    INSERT INTO projects (id, name, pinned_at) VALUES
      ('a', 'A', '2026-12-01T00:00:00.000Z'),
      ('b', 'B', '2026-12-02T00:00:00.000Z'),
      ('c', 'C', '2026-12-03T00:00:00.000Z'),
      ('d', 'D', NULL);
  `);
  const pinned = () =>
    db.prepare("SELECT id FROM projects WHERE pinned_at IS NOT NULL ORDER BY id").all().map((row) => row.id);
  return { db, repository: new ProjectRepository(db), pinned };
}

test("고정 하나를 풀고 다른 하나를 고정한다", () => {
  const { db, repository, pinned } = createRepository();
  repository.swapPinned("b", "d");
  assert.deepEqual(pinned(), ["a", "c", "d"]);
  db.close();
});

test("고정되지 않은 프로젝트를 풀려고 하면 아무것도 바꾸지 않는다", () => {
  const { db, repository, pinned } = createRepository();
  db.exec("INSERT INTO projects (id, name) VALUES ('e', 'E')");
  assert.throws(() => repository.swapPinned("e", "d"), /고정되지 않은/);
  assert.deepEqual(pinned(), ["a", "b", "c"]);
  db.close();
});

test("없는 프로젝트나 같은 프로젝트는 거절한다", () => {
  const { db, repository, pinned } = createRepository();
  assert.throws(() => repository.swapPinned("a", "zzz"), /찾을 수 없/);
  assert.throws(() => repository.swapPinned("a", "a"), /같은 프로젝트/);
  assert.deepEqual(pinned(), ["a", "b", "c"]);
  db.close();
});
