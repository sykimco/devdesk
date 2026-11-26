const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const code = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  module._compile(code, filename);
};

const { buildDataMapSnapshot } = require("./dataMapAnalysis.ts");
const document = (id, value) => ({
  id,
  name: id,
  status: "analyzed",
  category: "data",
  issue: null,
  value,
});

test("analyzes object, heterogeneous array, and primitive roots", () => {
  const snapshot = buildDataMapSnapshot("p1", [
    document("objects.json", [
      { id: 1, name: "A" },
      { id: 2, active: true },
    ]),
    document("primitive.json", "ready"),
    document("object.json", { entries: [1, { nested: true }] }),
  ]);
  assert.equal(snapshot.files[0].rootType, "array");
  assert.equal(snapshot.files[0].itemCount, 2);
  assert(
    snapshot.files[0].fields.some((field) => field.path === "$[*].active"),
  );
  assert.equal(snapshot.files[1].rootType, "string");
  assert(
    snapshot.files[2].fields.some(
      (field) => field.path === "$.entries[*].nested",
    ),
  );
});

test("counts occurrences and distinguishes inferred from verified references", () => {
  const documents = [
    document("monsters.json", [{ id: 1 }, { id: 2 }]),
    document("battles.json", [
      { monsterId: 1 },
      { monsterId: 1 },
      { monsterId: 9 },
    ]),
  ];
  const inferred = buildDataMapSnapshot("p1", documents).references;
  assert.equal(inferred.length, 1);
  assert.equal(inferred[0].evidence, "candidate");
  assert.equal(inferred[0].matchedCount, 2);
  assert.equal(inferred[0].unmatchedCount, 1);
  const rule = {
    id: "battle-monster",
    sourceFileId: "battles.json",
    sourceField: "$[*].monsterId",
    targetFileId: "monsters.json",
    targetField: "$[*].id",
  };
  const verified = buildDataMapSnapshot("p1", documents, [rule]).references;
  assert.equal(verified.length, 1);
  assert.equal(verified[0].evidence, "verified");
  assert.equal(verified[0].validation, "partial");
});

test("does not verify ambiguous targets or claim unrelated files are connected", () => {
  const rule = {
    id: "ambiguous",
    sourceFileId: "battles.json",
    sourceField: "$[*].monsterId",
    targetFileId: "monsters.json",
    targetField: "$[*].id",
  };
  const snapshot = buildDataMapSnapshot(
    "p1",
    [
      document("monsters.json", [{ id: 1 }, { id: 1 }]),
      document("battles.json", [{ monsterId: 1 }]),
      document("notes.json", { text: "none" }),
    ],
    [rule],
  );
  assert.equal(snapshot.references.length, 1);
  assert.equal(snapshot.references[0].evidence, "candidate");
  assert.equal(snapshot.references[0].validation, "ambiguous");
});

test("links individual records in both directions and reports missing identifiers", () => {
  const rule = {
    id: "skills",
    sourceFileId: "regions/forest/monsters.json",
    sourceField: "$[*].skillIds[*]",
    targetFileId: "common/skills.json",
    targetField: "$[*].id",
  };
  const snapshot = buildDataMapSnapshot(
    "p1",
    [
      document("common/skills.json", [
        { id: 101, name: "할퀴기" },
        { id: 102, name: "독 공격" },
      ]),
      document("regions/forest/monsters.json", [
        { id: 1, name: "늑대", skillIds: [101] },
        { id: 2, name: "독거미", skillIds: [101, 102, 999] },
      ]),
    ],
    [rule],
  );
  assert.equal(snapshot.references[0].evidence, "verified");
  assert.equal(snapshot.references[0].matchedCount, 3);
  assert.equal(snapshot.references[0].unmatchedCount, 1);
  assert.equal(
    snapshot.recordLinks.filter(
      (link) => link.targetRecordId === "common/skills.json#0",
    ).length,
    2,
  );
  assert.equal(snapshot.referenceIssues[0].value, "999");
  assert.equal(snapshot.referenceIssues[0].reason, "missing");
});
