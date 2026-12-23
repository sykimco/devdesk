const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  module._compile(code, filename);
};

const { migrateTodos } = require("./todoMigration.ts");
const { ProjectRepository } = require("./projectRepository.ts");

test("removes the legacy priority constraint, preserves TODOs, and allows text-only creation", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE projects (id TEXT PRIMARY KEY);
      INSERT INTO projects VALUES ('p1');
      CREATE TABLE todos (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL, text TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
        priority TEXT NOT NULL DEFAULT 'medium'
          CHECK (priority IN ('high', ',medium', 'low')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
      INSERT INTO todos (id, project_id, text, done, priority, created_at)
      VALUES ('old', 'p1', 'existing task', 1, 'low', '2026-01-01 00:00:00');
    `);
    migrateTodos(db);
    migrateTodos(db);
    const repository = new ProjectRepository(db);
    const id = repository.createTodo({ projectId: "p1", text: "new task" });
    assert.deepEqual(
      repository.findTodos("p1").find((todo) => todo.id === "old"),
      {
        id: "old",
        projectId: "p1",
        text: "existing task",
        done: true,
        createdAt: "2026-01-01 00:00:00",
      },
    );
    assert.equal(
      repository.findTodos("p1").find((todo) => todo.id === id)?.text,
      "new task",
    );
    assert.equal(
      db
        .prepare("PRAGMA table_info(todos)")
        .all()
        .some((column) => column.name === "priority"),
      false,
    );
  } finally {
    db.close();
  }
});

test("edits and deletes only the selected project's TODO without changing completion", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE projects (id TEXT PRIMARY KEY);
      INSERT INTO projects VALUES ('p1'), ('p2');
      CREATE TABLE todos (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL, text TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
    `);
    const repository = new ProjectRepository(db);
    const id = repository.createTodo({ projectId: "p1", text: "original" });
    repository.setTodoDone("p1", id, true);
    repository.updateTodoText("p1", id, " edited ");
    assert.equal(repository.findTodos("p1")[0].text, "edited");
    assert.equal(repository.findTodos("p1")[0].done, true);
    assert.throws(() => repository.updateTodoText("p1", id, "  "), /필수/);
    assert.throws(
      () => repository.updateTodoText("p2", id, "wrong"),
      /찾을 수 없습니다/,
    );
    assert.throws(() => repository.deleteTodo("p2", id), /찾을 수 없습니다/);
    assert.equal(repository.findTodos("p1").length, 1);
    repository.deleteTodo("p1", id);
    assert.deepEqual(repository.findTodos("p1"), []);
  } finally {
    db.close();
  }
});
