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

const { analyzeCodeMap } = require("./codeMapAnalyzer.ts");

function write(root, relative, contents) {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

function hasEdge(snapshot, source, target) {
  return snapshot.edges.some(
    (edge) => edge.source === source && edge.target === target,
  );
}

test("resolves tsconfig path aliases, baseUrl, and leaves packages unlinked", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-alias-"));
  try {
    write(
      root,
      "tsconfig.json",
      `{
        // 주석과 끝 쉼표가 있어도 읽어야 한다.
        "compilerOptions": {
          "baseUrl": ".",
          "paths": {
            "@/*": ["src/*"],
            "@shared": ["src/shared/index.ts"],
          },
        },
      }`,
    );
    write(
      root,
      "src/app.tsx",
      `import { format } from "@/utils/format";
       import shared from "@shared";
       import { helper } from "./helper";
       import React from "react";
       const lazy = await import("@/utils/format");`,
    );
    write(root, "src/utils/format.ts", "export const format = 1;");
    write(root, "src/shared/index.ts", "export default 1;");
    write(root, "src/helper.ts", "export const helper = 1;");
    write(root, "src/legacy.ts", `require("src/utils/format");`);

    const snapshot = await analyzeCodeMap(root);
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/utils/format.ts"), "@/* 별칭");
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/shared/index.ts"), "정확 일치 별칭");
    assert.ok(hasEdge(snapshot, "src/app.tsx", "src/helper.ts"), "기존 상대 경로");
    assert.ok(hasEdge(snapshot, "src/legacy.ts", "src/utils/format.ts"), "baseUrl 기준 해석");
    assert.equal(
      snapshot.edges.filter((edge) => edge.source === "src/app.tsx").length,
      3,
      "react 같은 패키지는 간선을 만들지 않는다",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("reads a nested config through extends and references", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-nested-"));
  try {
    write(
      root,
      "frontend/tsconfig.json",
      `{ "references": [{ "path": "./tsconfig.app.json" }] }`,
    );
    write(
      root,
      "frontend/tsconfig.app.json",
      `{ "extends": "./tsconfig.base.json" }`,
    );
    write(
      root,
      "frontend/tsconfig.base.json",
      `{ "compilerOptions": { "paths": { "~/*": ["src/*"] } } }`,
    );
    write(root, "frontend/src/page.tsx", `import { api } from "~/api/client";`);
    write(root, "frontend/src/api/client.ts", "export const api = 1;");
    // 같은 별칭을 쓰지만 서로 다른 폴더를 가리키는 두 번째 패키지
    write(
      root,
      "admin/tsconfig.json",
      `{ "compilerOptions": { "paths": { "~/*": ["app/*"] } } }`,
    );
    write(root, "admin/app/main.ts", `import { api } from "~/api/client";`);
    write(root, "admin/app/api/client.ts", "export const api = 2;");

    const snapshot = await analyzeCodeMap(root);
    assert.ok(
      hasEdge(snapshot, "frontend/src/page.tsx", "frontend/src/api/client.ts"),
      "references·extends 를 따라간 별칭",
    );
    assert.ok(
      hasEdge(snapshot, "admin/app/main.ts", "admin/app/api/client.ts"),
      "가까운 설정이 우선",
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("keeps working when there is no config at all", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "devdesk-code-map-plain-"));
  try {
    write(root, "src/a.ts", `import { b } from "./b";\nimport x from "lodash";`);
    write(root, "src/b.ts", "export const b = 1;");
    const snapshot = await analyzeCodeMap(root);
    assert.equal(snapshot.edges.length, 1);
    assert.ok(hasEdge(snapshot, "src/a.ts", "src/b.ts"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
