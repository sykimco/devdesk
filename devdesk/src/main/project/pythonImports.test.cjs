const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(code, filename);
};

const { parsePythonImports, resolvePythonImport } = require("./pythonImports.ts");

/** source 가 from 파일에 있을 때 이어지는 파일들 */
const targets = (from, source, files) =>
  parsePythonImports(source).imports.flatMap((item) =>
    resolvePythonImport(item, from, new Set(files)),
  );

test("프로젝트 안쪽 폴더를 기준으로 한 절대 import 를 찾는다", () => {
  const files = ["ai/src/__init__.py", "ai/src/config.py", "ai/src/train.py", "ai/api/main.py"];
  assert.deepEqual(targets("ai/src/train.py", "from src.config import A", files), ["ai/src/config.py"]);
  assert.deepEqual(targets("ai/api/main.py", "import src.config as c, json", files), ["ai/src/config.py"]);
});

test("상대 import 는 점 개수만큼 올라간다", () => {
  const files = ["app/__init__.py", "app/a.py", "app/core/__init__.py", "app/core/b.py", "app/core/c.py"];
  assert.deepEqual(targets("app/core/b.py", "from .c import x", files), ["app/core/c.py"]);
  assert.deepEqual(targets("app/core/b.py", "from ..a import x", files), ["app/a.py"]);
  assert.deepEqual(targets("app/core/b.py", "from . import c", files), ["app/core/c.py"]);
  assert.deepEqual(targets("app/core/b.py", "from ..... import a", files), [], "프로젝트 밖");
});

test("여러 줄 import 와 함수 안 import 를 읽는다", () => {
  const files = ["a.py", "b.py", "c.py"];
  const source = "from a import (\n    X,  # 주석 )\n    Y as Z,\n)\ndef run():\n    from b import \\\n        T\n";
  assert.deepEqual(targets("c.py", source, files), ["a.py", "b.py"]);
});

test("from 패키지 import 이름은 파일이면 그 파일, 아니면 __init__ 이다", () => {
  const files = ["src/__init__.py", "src/config.py", "main.py"];
  assert.deepEqual(targets("main.py", "from src import config, VERSION", files), [
    "src/config.py",
    "src/__init__.py",
  ]);
});

test("패키지 안의 import logging 을 옆 파일로 잇지 않는다", () => {
  const files = ["app/__init__.py", "app/logging.py", "app/main.py"];
  assert.deepEqual(targets("app/main.py", "import logging", files), []);
  assert.deepEqual(targets("run/x.py", "import helper", ["run/helper.py", "run/x.py"]), ["run/helper.py"]);
});

test("주석과 문서 문자열 안의 import 는 읽지 않는다", () => {
  const source = '"""예시\nimport a\n"""\n# import a\ntext = "# 주석 아님"\nimport b\n';
  assert.deepEqual(targets("c.py", source, ["a.py", "b.py", "c.py"]), ["b.py"]);
});

test("TYPE_CHECKING 안의 import 만 타입 전용이다", () => {
  const { imports } = parsePythonImports("if TYPE_CHECKING:\n    from a import (\n        A,\n    )\n    import b\n\nimport c\n");
  assert.deepEqual(
    imports.map((item) => [item.module, item.typeOnly]),
    [["a", true], ["b", true], ["c", false]],
  );
});

test("이름이 적힌 import_module 은 잇고, 실행할 때 정해지면 개수만 센다", () => {
  const source = 'import_module("jobs.a")\nimport_module(f"jobs.{name}")\n__import__(name)\n';
  const { dynamicCount } = parsePythonImports(source);
  assert.equal(dynamicCount, 2);
  assert.deepEqual(targets("run.py", source, ["run.py", "jobs/a.py"]), ["jobs/a.py"]);
});
