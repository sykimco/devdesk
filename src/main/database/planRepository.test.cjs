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

const { PlanRepository } = require("./planRepository.ts");

function createRepository() {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE projects (id TEXT PRIMARY KEY);
    INSERT INTO projects VALUES ('p1'), ('p2');
    CREATE TABLE plan_versions (
      id TEXT PRIMARY KEY, project_id TEXT NOT NULL, name TEXT NOT NULL,
      version TEXT NOT NULL, goal TEXT NOT NULL, target_date TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (project_id, name), UNIQUE (id, project_id),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    CREATE TABLE plan_items (
      id TEXT PRIMARY KEY, project_id TEXT NOT NULL, version_id TEXT NOT NULL,
      name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'planned', priority TEXT NOT NULL DEFAULT 'medium',
      target_date TEXT, acceptance_criteria TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0, completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (version_id, project_id) REFERENCES plan_versions(id, project_id) ON DELETE CASCADE
    );
  `);
  return { db, repository: new PlanRepository(db) };
}

function addVersion(repository, projectId, name, sortOrder) {
  return repository.createVersion({
    projectId,
    name,
    version: name,
    goal: "goal",
    targetDate: null,
    sortOrder,
  });
}

function addItem(repository, projectId, versionId, name, sortOrder) {
  return repository.createItem({
    projectId,
    versionId,
    name,
    description: "description",
    status: "planned",
    priority: "medium",
    targetDate: null,
    acceptanceCriteria: "",
    sortOrder,
  });
}

test("deleting a middle feature compacts stored order without changing IDs", () => {
  const { db, repository } = createRepository();
  try {
    const versionId = addVersion(repository, "p1", "v1", 0);
    const ids = [0, 1, 2].map((index) =>
      addItem(repository, "p1", versionId, `feature-${index}`, index),
    );
    repository.deleteItem("p1", ids[1]);
    assert.deepEqual(
      repository.list("p1").items.map(({ id, sortOrder }) => [id, sortOrder]),
      [
        [ids[0], 0],
        [ids[2], 1],
      ],
    );
    assert.throws(
      () => repository.deleteItem("p2", ids[0]),
      /없는 핵심 기능/,
    );
    assert.equal(repository.list("p1").items.length, 2);
  } finally {
    db.close();
  }
});

test("editing a feature persists fields and cannot move it to another project's milestone", () => {
  const { db, repository } = createRepository();
  try {
    const versionId = addVersion(repository, "p1", "v1", 0);
    const otherVersionId = addVersion(repository, "p2", "other", 0);
    const id = addItem(repository, "p1", versionId, "before", 0);
    const input = {
      ...repository.list("p1").items[0],
      name: "after",
      description: "edited",
      status: "completed",
    };
    repository.updateItem(input);
    assert.deepEqual(
      repository
        .list("p1")
        .items.map(({ id: actualId, name, description, status }) => [
          actualId,
          name,
          description,
          status,
        ]),
      [[id, "after", "edited", "completed"]],
    );
    assert.throws(
      () => repository.updateItem({ ...input, versionId: otherVersionId }),
      /대상 마일스톤/,
    );
    assert.equal(repository.list("p1").items[0].versionId, versionId);
  } finally {
    db.close();
  }
});

test("bulk feature edit is atomic and selected deletion compacts order", () => {
  const { db, repository } = createRepository();
  try {
    const versionId = addVersion(repository, "p1", "v1", 0);
    const otherVersionId = addVersion(repository, "p2", "other", 0);
    const ids = [0, 1, 2].map((index) =>
      addItem(repository, "p1", versionId, `feature-${index}`, index),
    );
    const [first, second, third] = repository.list("p1").items;
    repository.updateItems("p1", [
      { ...first, name: "edited-first" },
      { ...second, name: "edited-second" },
      third,
    ]);
    assert.deepEqual(
      repository.list("p1").items.map((item) => item.name),
      ["edited-first", "edited-second", "feature-2"],
    );
    assert.throws(
      () =>
        repository.updateItems("p1", [
          { ...first, name: "rolled-back" },
          { ...second, versionId: otherVersionId },
        ]),
      /대상 마일스톤/,
    );
    assert.equal(repository.list("p1").items[0].name, "edited-first");
    assert.throws(
      () => repository.deleteItems("p1", [ids[1], "missing"]),
      /없는 핵심 기능/,
    );
    assert.equal(repository.list("p1").items.length, 3);
    repository.deleteItems("p1", [ids[1]]);
    assert.deepEqual(
      repository.list("p1").items.map(({ id, sortOrder }) => [id, sortOrder]),
      [
        [ids[0], 0],
        [ids[2], 1],
      ],
    );
  } finally {
    db.close();
  }
});

test("bulk milestone edits roll back and selected deletion cascades only within the project", () => {
  const { db, repository } = createRepository();
  try {
    const first = addVersion(repository, "p1", "first", 0);
    const second = addVersion(repository, "p1", "second", 1);
    const third = addVersion(repository, "p1", "third", 2);
    const other = addVersion(repository, "p2", "other", 0);
    const linked = addItem(repository, "p1", second, "linked", 0);
    repository.updateVersions(
      "p1",
      repository
        .list("p1")
        .versions.map((entry) => ({ ...entry, goal: "updated" })),
    );
    assert.ok(
      repository.list("p1").versions.every((entry) => entry.goal === "updated"),
    );
    assert.throws(() =>
      repository.updateVersions("p1", [
        { ...repository.list("p1").versions[0], goal: "rolled-back" },
        { ...repository.list("p1").versions[1], name: "first" },
      ]),
    );
    assert.equal(repository.list("p1").versions[0].goal, "updated");
    assert.throws(
      () =>
        repository.updateVersions("p1", [
          { ...repository.list("p1").versions[0], name: "changed" },
          { ...repository.list("p2").versions[0], name: "invalid" },
        ]),
      /올바르지 않습니다/,
    );
    assert.throws(
      () => repository.deleteVersions("p1", [second, other]),
      /없는 마일스톤/,
    );
    assert.equal(repository.list("p1").items[0].id, linked);
    repository.deleteVersions("p1", [second]);
    assert.deepEqual(
      repository
        .list("p1")
        .versions.map(({ id, sortOrder }) => [id, sortOrder]),
      [
        [first, 0],
        [third, 1],
      ],
    );
    assert.deepEqual(repository.list("p1").items, []);
    assert.equal(repository.list("p2").versions[0].id, other);
  } finally {
    db.close();
  }
});

test("목표가 비어 있어도 마일스톤을 만들고 수정한다", () => {
  const { db, repository } = createRepository();
  const id = repository.createVersion({
    projectId: "p1",
    name: "첫 마일스톤",
    version: "v0.1",
    goal: "",
    targetDate: null,
    sortOrder: 0,
  });
  assert.ok(id, "목표 없이도 만들어진다");

  repository.updateVersion({
    id,
    projectId: "p1",
    name: "이름 변경",
    version: "v0.2",
    goal: "",
    targetDate: null,
    sortOrder: 0,
  });
  const saved = db
    .prepare("SELECT name, version, goal FROM plan_versions WHERE id = ?")
    .get(id);
  assert.equal(saved.name, "이름 변경");
  assert.equal(saved.version, "v0.2");
  assert.equal(saved.goal, "");
  db.close();
});

test("이름이나 버전이 비면 거절한다", () => {
  const { db, repository } = createRepository();
  const base = {
    projectId: "p1",
    name: "이름",
    version: "v1",
    goal: "",
    targetDate: null,
    sortOrder: 0,
  };
  assert.throws(() => repository.createVersion({ ...base, name: "  " }), /이름과 버전/);
  assert.throws(() => repository.createVersion({ ...base, version: "" }), /이름과 버전/);
  db.close();
});
