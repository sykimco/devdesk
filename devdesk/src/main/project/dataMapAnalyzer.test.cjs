const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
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

const { analyzeDataMap } = require("./dataMapAnalyzer.ts");

test("scans project JSON and reports excluded, invalid, and unresolved rule targets", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-data-map-"));
  try {
    fs.writeFileSync(
      path.join(root, "monsters.json"),
      JSON.stringify([{ id: 1 }]),
    );
    fs.writeFileSync(
      path.join(root, "battles.json"),
      JSON.stringify([{ monsterId: 1 }]),
    );
    fs.writeFileSync(path.join(root, "invalid.json"), "{");
    fs.writeFileSync(path.join(root, "package-lock.json"), "{}");
    const snapshot = await analyzeDataMap("p1", root, [
      {
        id: "missing",
        sourceFileId: "battles.json",
        sourceField: "$[*].monsterId",
        targetFileId: "absent.json",
        targetField: "$[*].id",
      },
    ]);
    assert.equal(snapshot.projectId, "p1");
    assert.equal(snapshot.scannedFileCount, 2);
    assert.equal(
      snapshot.files.find((file) => file.id === "invalid.json").status,
      "invalid-json",
    );
    assert.equal(
      snapshot.files.find((file) => file.id === "package-lock.json").status,
      "excluded",
    );
    assert.equal(snapshot.references[0].evidence, "candidate");
    assert(
      snapshot.issues.some((issue) =>
        issue.includes("대상 파일을 찾지 못했습니다"),
      ),
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("applies a folder pattern to same-named files without mixing project paths", async () => {
  const root = fs.mkdtempSync(
    path.join(os.tmpdir(), "devdesk-data-map-pattern-"),
  );
  try {
    fs.mkdirSync(path.join(root, "common"));
    fs.mkdirSync(path.join(root, "regions", "forest"), { recursive: true });
    fs.mkdirSync(path.join(root, "regions", "desert"), { recursive: true });
    fs.writeFileSync(
      path.join(root, "common", "skills.json"),
      JSON.stringify([{ id: 101 }]),
    );
    for (const region of ["forest", "desert"]) {
      fs.writeFileSync(
        path.join(root, "regions", region, "monsters.json"),
        JSON.stringify([{ name: region, skillIds: [101] }]),
      );
    }
    const rule = {
      id: "skills",
      sourceFileId: "regions/*/monsters.json",
      sourceField: "$[*].skillIds[*]",
      targetFileId: "common/skills.json",
      targetField: "$[*].id",
    };
    const snapshot = await analyzeDataMap("p1", root, [rule]);
    assert.equal(
      snapshot.references.filter(
        (reference) => reference.evidence === "verified",
      ).length,
      2,
    );
    assert.equal(snapshot.recordLinks.length, 2);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
