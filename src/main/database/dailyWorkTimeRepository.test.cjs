const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  module._compile(code, filename);
};

const { DailyWorkTimeRepository } = require("./dailyWorkTimeRepository.ts");

test("stores one daily total per project and date", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE daily_work_times (
    project_id TEXT NOT NULL,
    work_date TEXT NOT NULL,
    total_seconds INTEGER NOT NULL DEFAULT 0 CHECK (total_seconds >= 0),
    PRIMARY KEY (project_id, work_date)
  )`);
  const repository = new DailyWorkTimeRepository(db);
  repository.addSeconds("p1", "2026-11-27", 30);
  repository.addSeconds("p1", "2026-11-27", 45);
  repository.addSeconds("p1", "2026-11-28", 10);
  repository.addSeconds("p2", "2026-11-27", 90);
  assert.equal(repository.getSeconds("p1", "2026-11-27"), 75);
  assert.deepEqual(repository.list("p1").map((row) => ({ ...row })), [
    { workDate: "2026-11-28", totalSeconds: 10 },
    { workDate: "2026-11-27", totalSeconds: 75 },
  ]);
  assert.equal(repository.getSeconds("p2", "2026-11-27"), 90);
  db.close();
});
