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

const { DataMapRuleRepository } = require("./dataMapRuleRepository.ts");

test("persists rules per project and prevents cross-project edits", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(`
      CREATE TABLE projects (id TEXT PRIMARY KEY);
      INSERT INTO projects VALUES ('p1'), ('p2');
      CREATE TABLE data_map_rules (
        id TEXT PRIMARY KEY, project_id TEXT NOT NULL,
        source_file_id TEXT NOT NULL, source_field TEXT NOT NULL,
        target_file_id TEXT NOT NULL, target_field TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
    `);
    const repository = new DataMapRuleRepository(db);
    const rule = {
      id: "rule-1",
      sourceFileId: "regions/*/monsters.json",
      sourceField: "$[*].skillIds[*]",
      targetFileId: "common/skills.json",
      targetField: "$[*].id",
    };
    repository.save("p1", rule);
    assert.deepEqual(repository.list("p1"), [rule]);
    assert.deepEqual(repository.list("p2"), []);
    assert.throws(
      () => repository.save("p2", { ...rule, targetField: "$.id" }),
      /다른 프로젝트/,
    );
    repository.delete("p2", rule.id);
    assert.equal(repository.list("p1").length, 1);
    repository.delete("p1", rule.id);
    assert.deepEqual(repository.list("p1"), []);
  } finally {
    db.close();
  }
});
