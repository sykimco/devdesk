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

const {
  SettingsRepository,
  DEFAULT_DAILY_GOAL_MINUTES,
} = require("./settingsRepository.ts");

function createRepository() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);",
  );
  return { db, repository: new SettingsRepository(db) };
}

test("저장된 값이 없으면 기본값을 돌려준다", () => {
  const { db, repository } = createRepository();
  assert.equal(repository.getDailyGoalMinutes(), DEFAULT_DAILY_GOAL_MINUTES);
  db.close();
});

test("설정한 값을 그대로 읽는다", () => {
  const { db, repository } = createRepository();
  repository.setDailyGoalMinutes(210);
  assert.equal(repository.getDailyGoalMinutes(), 210);
  db.close();
});

test("다시 설정하면 행이 늘지 않고 덮어쓴다", () => {
  const { db, repository } = createRepository();
  repository.setDailyGoalMinutes(120);
  repository.setDailyGoalMinutes(300);
  assert.equal(repository.getDailyGoalMinutes(), 300);
  const rows = db.prepare("SELECT COUNT(*) AS count FROM app_settings").get();
  assert.equal(rows.count, 1);
  db.close();
});

test("범위를 벗어난 값은 거부한다", () => {
  const { db, repository } = createRepository();
  assert.throws(() => repository.setDailyGoalMinutes(0));
  assert.throws(() => repository.setDailyGoalMinutes(1441));
  assert.throws(() => repository.setDailyGoalMinutes(90.5));
  db.close();
});

test("DB 값이 깨져 있으면 기본값으로 돌아간다", () => {
  const { db, repository } = createRepository();
  db.prepare("INSERT INTO app_settings (key, value) VALUES (?, ?)").run(
    "daily_goal_minutes",
    "abc",
  );
  assert.equal(repository.getDailyGoalMinutes(), DEFAULT_DAILY_GOAL_MINUTES);
  db.close();
});

test("접어 둔 섹션을 저장하고 읽는다", () => {
  const { db, repository } = createRepository();
  assert.deepEqual(repository.getCollapsedSections(), []);
  repository.setCollapsedSections(["projects", "month", "projects"]);
  assert.deepEqual(repository.getCollapsedSections(), ["projects", "month"]);
  repository.setCollapsedSections([]);
  assert.deepEqual(repository.getCollapsedSections(), []);
  db.close();
});

test("값이 깨졌으면 아무것도 접지 않은 것으로 본다", () => {
  const { db, repository } = createRepository();
  db.prepare("INSERT INTO app_settings (key, value) VALUES (?, ?)").run(
    "dashboard_collapsed_sections",
    "{ 깨진 값",
  );
  assert.deepEqual(repository.getCollapsedSections(), []);
  db.prepare("UPDATE app_settings SET value = ? WHERE key = ?").run(
    '["projects", 3, null]',
    "dashboard_collapsed_sections",
  );
  assert.deepEqual(repository.getCollapsedSections(), ["projects"]);
  db.close();
});

test("문자열이 아닌 섹션 이름은 거절한다", () => {
  const { db, repository } = createRepository();
  assert.throws(() => repository.setCollapsedSections([1]), /올바르지 않/);
  db.close();
});
