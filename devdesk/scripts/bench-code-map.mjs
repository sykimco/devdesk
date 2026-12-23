/**
 * 코드 맵 분석 함수의 실행 시간을 잰다. 앱 화면과 IPC 시간은 들어가지 않는다.
 * 먼저 make-bench-project.mjs 로 시험용 프로젝트를 만들어야 한다.
 *
 * 결과는 benchmarks/code-map.csv 에 덧붙인다. 이름을 붙여 두면 개선 전후를 비교하기 쉽다.
 *
 * --base 를 주면 그 커밋의 분석기와 지금 분석기를 한 번씩 번갈아 잰다.
 * 따로 재면 백신이나 전원 상태에 따라 값이 몇 배씩 흔들려 비교할 수 없다.
 *
 * 실행: node scripts/bench-code-map.mjs [--label=이름] [--base=커밋] [--root=C:\\bench]
 */
import { execFileSync } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { root, label, base } = parseArgs({
  options: {
    root: { type: "string", default: "C:\\bench" },
    label: { type: "string", default: "" },
    base: { type: "string", default: "" },
  },
}).values;
const csvPath = fileURLToPath(new URL("../benchmarks/code-map.csv", import.meta.url));
const sizes = [100, 500, 1500];
const rounds = 10;

// 테스트와 같은 방식으로 앱의 TypeScript 파일을 그대로 불러온다. 복사본을 재지 않기 위함이다.
const require = createRequire(import.meta.url);
const ts = require("typescript");
require.extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};
const analyzerPath = "src/main/project/codeMapAnalyzer.ts";
const variants = [{ name: label || "current", analyze: require(`../${analyzerPath}`).analyzeCodeMap }];
if (base) variants.unshift({ name: `base ${base}`, analyze: loadAnalyzerAt(base) });

/** 지정한 커밋의 분석기를 임시 폴더에 꺼내 불러온다. 작업 중인 파일은 건드리지 않는다. */
function loadAnalyzerAt(commit) {
  const cwd = fileURLToPath(new URL("..", import.meta.url));
  const folder = mkdtempSync(path.join(os.tmpdir(), "devdesk-bench-"));
  try {
    for (const file of [analyzerPath, "src/main/project/pythonImports.ts"])
      writeFileSync(
        path.join(folder, path.basename(file)),
        execFileSync("git", ["show", `${commit}:./${file}`], { cwd }),
      );
    return require(path.join(folder, path.basename(analyzerPath))).analyzeCodeMap;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** 빨라도 결과가 틀리면 의미가 없으므로 파일 수와 관계 수를 매번 확인한다. */
function assertCorrect(result, size) {
  const expectedEdges = size * 3 - 6;
  if (result.nodes.length !== size || result.edges.length !== expectedEdges)
    throw new Error(
      `분석 결과가 다르다. 파일 ${result.nodes.length}/${size}, 관계 ${result.edges.length}/${expectedEdges}`,
    );
}

function median(sorted) {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const rows = [];
for (const size of sizes) {
  const folder = path.join(root, String(size));
  if (!existsSync(folder)) {
    console.error(`${folder} 가 없다. node scripts/make-bench-project.mjs 를 먼저 실행한다.`);
    process.exit(1);
  }
  // 첫 실행은 파일 캐시와 코드 최적화가 준비되지 않아 느리다. 기록하지 않는다.
  for (const { analyze } of variants) assertCorrect(await analyze(folder), size);

  const timesByName = new Map(variants.map(({ name }) => [name, []]));
  for (let round = 0; round < rounds; round += 1) {
    // 먼저 도는 쪽이 늘 불리하지 않도록 순서를 매번 뒤집는다.
    const order = round % 2 ? [...variants].reverse() : variants;
    for (const { name, analyze } of order) {
      const start = performance.now();
      const result = await analyze(folder);
      timesByName.get(name).push(performance.now() - start);
      assertCorrect(result, size);
    }
  }
  for (const [name, times] of timesByName) {
    times.sort((a, b) => a - b);
    rows.push({
      label: name,
      files: size,
      edges: size * 3 - 6,
      medianMs: Math.round(median(times)),
      minMs: Math.round(times[0]),
      maxMs: Math.round(times[times.length - 1]),
    });
  }
}

/** 쉼표나 따옴표가 든 값은 따옴표로 감싸야 칸이 밀리지 않는다. */
const csvCell = (value) =>
  /[",\r\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value);

function saveCsv() {
  const common = {
    measuredAt: new Date().toISOString(),
    label: "",
    node: process.version,
    cpu: os.cpus()[0]?.model.trim() ?? "",
    memoryGB: Math.round(os.totalmem() / 1024 ** 3),
    rounds,
  };
  const records = rows.map((row) => ({ ...common, ...row }));
  mkdirSync(path.dirname(csvPath), { recursive: true });
  // 앞의 BOM 이 있어야 Excel 이 한글을 깨지 않고 연다.
  if (!existsSync(csvPath))
    appendFileSync(csvPath, `\uFEFF${Object.keys(records[0]).join(",")}\n`);
  appendFileSync(
    csvPath,
    records.map((record) => `${Object.values(record).map(csvCell).join(",")}\n`).join(""),
  );
}

console.log(`Node ${process.version}, ${os.version()}, ${os.arch()}`);
console.log(`${os.cpus()[0]?.model.trim()}, 메모리 ${Math.round(os.totalmem() / 1024 ** 3)}GB`);
console.log(`크기별 준비 실행 1회 뒤 ${rounds}회 측정`);
console.table(rows);
saveCsv();
console.log(`저장: ${csvPath}`);
