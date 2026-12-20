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

const { ensureProjectDailyGoal } = require("./projectGoalMigration.ts");
const { ensureProjectPinnedAt } = require("./projectPinMigration.ts");
const { ProjectRepository } = require("./projectRepository.ts");

test("existing projects receive a default goal and can update it", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE projects (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT,
    project_path TEXT NOT NULL, start_date TEXT, target_date TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  ); INSERT INTO projects (id, name, project_path) VALUES ('p1', 'Test', '/test');`);
  ensureProjectDailyGoal(db);
  ensureProjectDailyGoal(db);
  ensureProjectPinnedAt(db);
  ensureProjectPinnedAt(db);
  const repository = new ProjectRepository(db);
  assert.equal(repository.findProjectById("p1").dailyGoalMinutes, 240);
  repository.setDailyGoal("p1", 135);
  assert.equal(repository.findProjectById("p1").dailyGoalMinutes, 135);
  assert.throws(() => repository.setDailyGoal("p1", 0));
  assert.throws(() => repository.setDailyGoal("p2", 60));
  db.close();
});
