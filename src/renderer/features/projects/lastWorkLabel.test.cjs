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
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(code, filename);
};

const { lastWorkLabel } = require("./lastWorkLabel.ts");

const day = (workDate, totalSeconds) => ({ workDate, totalSeconds });

test("기록이 없거나 0초뿐이면 기록 없음", () => {
  assert.equal(lastWorkLabel([], "2026-12-21"), "기록 없음");
  assert.equal(lastWorkLabel([day("2026-12-20", 0)], "2026-12-21"), "기록 없음");
});

test("마지막으로 일한 날을 기준으로 적는다", () => {
  assert.equal(lastWorkLabel([day("2026-12-21", 7800)], "2026-12-21"), "오늘 2h 10m");
  assert.equal(lastWorkLabel([day("2026-12-01", 60), day("2026-12-20", 60)], "2026-12-21"), "어제");
  assert.equal(lastWorkLabel([day("2026-12-09", 60), day("2026-12-21", 0)], "2026-12-21"), "12일 전");
  assert.equal(lastWorkLabel([day("2026-09-21", 60)], "2026-12-21"), "3개월 전");
  assert.equal(lastWorkLabel([day("2024-12-21", 60)], "2026-12-21"), "2년 전");
});
