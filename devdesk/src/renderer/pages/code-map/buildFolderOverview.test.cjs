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

const { buildFolderOverview } = require("./buildFolderOverview.ts");
const { layoutCodeMap } = require("./layoutCodeMap.ts");

const paths = [
  "pages/A.tsx",
  "pages/B.tsx",
  "pages/Unrelated.tsx",
  "services/api.ts",
];
const files = paths.map((path) => ({
  id: path,
  path,
  name: path.split("/").at(-1),
  type: "class",
  x: 0,
  y: 0,
}));
const imports = [
  { source: paths[0], target: paths[3], relation: "import" },
  { source: paths[1], target: paths[3], relation: "import" },
];
const originalFiles = structuredClone(files);
const originalImports = structuredClone(imports);
const ids = (view) => new Set(view.nodes.map((node) => node.id));
const edge = (view, source, target) =>
  view.edges.find((item) => item.source === source && item.target === target);

test("collapsed folders aggregate imports without changing direction", () => {
  const view = buildFolderOverview(files, imports, 1);
  assert.deepEqual(ids(view), new Set(["module:pages", "module:services"]));
  assert.equal(view.edges.length, 1);
  assert.equal(edge(view, "module:pages", "module:services").count, 2);
  assert.equal(view.representativeByFile.get(paths[0]), "module:pages");
});

test("expanding one folder keeps the other folder and file-to-folder edges", () => {
  const view = buildFolderOverview(
    files,
    imports,
    1,
    new Set(["module:pages"]),
  );
  assert.ok(ids(view).has("module:services"));
  assert.ok(ids(view).has(paths[2]));
  assert.equal(
    view.nodes.find((node) => node.id === paths[0]).parentId,
    "module:pages",
  );
  assert.equal(edge(view, paths[0], "module:services").count, 1);
  assert.equal(edge(view, paths[1], "module:services").count, 1);
  assert.equal(view.edges.length, 2);
});

test("expanding both folders shows file-to-file edges, then collapsing restores aggregation", () => {
  const expanded = buildFolderOverview(
    files,
    imports,
    1,
    new Set(["module:pages", "module:services"]),
  );
  assert.equal(edge(expanded, paths[0], paths[3]).count, 1);
  assert.equal(edge(expanded, paths[1], paths[3]).count, 1);
  const collapsed = buildFolderOverview(files, imports, 1);
  assert.equal(edge(collapsed, "module:pages", "module:services").count, 2);
});

test("depth changes ignore stale expanded ids and never create dangling edges", () => {
  const nestedFiles = ["src/pages/A.tsx", "src/services/api.ts"].map(
    (path) => ({
      id: path,
      path,
      name: path.split("/").at(-1),
      type: "class",
      x: 0,
      y: 0,
    }),
  );
  const nestedImports = [
    {
      source: nestedFiles[0].id,
      target: nestedFiles[1].id,
      relation: "import",
    },
  ];
  const view = buildFolderOverview(
    nestedFiles,
    nestedImports,
    2,
    new Set(["module:src"]),
  );
  const visible = ids(view);
  assert.deepEqual(
    visible,
    new Set(["module:src/pages", "module:src/services"]),
  );
  assert.ok(
    view.edges.every(
      (item) => visible.has(item.source) && visible.has(item.target),
    ),
  );
  assert.deepEqual(files, originalFiles);
  assert.deepEqual(imports, originalImports);
});

test("opposite import directions remain separate and internal imports do not create self edges", () => {
  const reverse = { source: paths[3], target: paths[0], relation: "import" };
  const internal = { source: paths[0], target: paths[1], relation: "import" };
  const view = buildFolderOverview(files, [...imports, reverse, internal], 1);
  assert.equal(edge(view, "module:pages", "module:services").count, 2);
  assert.equal(edge(view, "module:services", "module:pages").count, 1);
  assert.equal(view.edges.length, 2);
});

test("nested folders reveal only direct children until the child folder is expanded", () => {
  const nested = [
    "src/pages/feature/A.tsx",
    "src/pages/Root.tsx",
    "src/services/api.ts",
  ].map((path) => ({
    id: path,
    path,
    name: path.split("/").at(-1),
    type: "class",
    x: 0,
    y: 0,
  }));
  const relation = [
    { source: nested[0].id, target: nested[2].id, relation: "import" },
  ];
  const first = buildFolderOverview(
    nested,
    relation,
    2,
    new Set(["module:src/pages"]),
  );
  assert.ok(ids(first).has("module:src/pages/feature"));
  assert.ok(ids(first).has(nested[1].id));
  assert.ok(!ids(first).has(nested[0].id));
  assert.equal(
    edge(first, "module:src/pages/feature", "module:src/services").count,
    1,
  );

  const second = buildFolderOverview(
    nested,
    relation,
    2,
    new Set(["module:src/pages", "module:src/pages/feature"]),
  );
  assert.equal(
    second.nodes.find((node) => node.id === nested[0].id).parentId,
    "module:src/pages/feature",
  );
  assert.equal(edge(second, nested[0].id, "module:src/services").count, 1);
});

test("mixed folder depths never render an ancestor and descendant as separate roots", () => {
  const mixed = ["src/pages/Root.tsx", "src/pages/nested/A.tsx"].map(
    (path) => ({
      id: path,
      path,
      name: path.split("/").at(-1),
      type: "class",
      x: 0,
      y: 0,
    }),
  );
  const view = buildFolderOverview(mixed, [], 2, new Set(["module:src/pages"]));
  assert.equal(view.nodes.filter((node) => !node.parentId).length, 1);
  assert.ok(ids(view).has("module:src/pages/nested"));
  assert.ok(ids(view).has(mixed[0].id));
});

test("root files do not collapse every folder into a single dot node", () => {
  const mixed = [
    "vite.config.ts",
    "src/main/index.ts",
    "src/renderer/app.tsx",
  ].map((path) => ({
    id: path,
    path,
    name: path.split("/").at(-1),
    type: "class",
    x: 0,
    y: 0,
  }));
  const view = buildFolderOverview(mixed, [], 2);
  assert.ok(ids(view).has("vite.config.ts"));
  assert.ok(ids(view).has("module:src/main"));
  assert.ok(ids(view).has("module:src/renderer"));
  assert.ok(!ids(view).has("module:."));
});

test("expanded folder places files in multiple columns without overlap", () => {
  const many = Array.from({ length: 7 }, (_, index) => ({
    id: `pages/F${index}.tsx`,
    path: `pages/F${index}.tsx`,
    name: `F${index}.tsx`,
    type: "class",
    x: 0,
    y: 0,
  }));
  const view = buildFolderOverview(many, [], 1, new Set(["module:pages"]));
  const parent = view.nodes.find((node) => node.id === "module:pages");
  const children = view.nodes.filter((node) => node.parentId === parent.id);
  assert.equal(new Set(children.map((node) => node.x)).size, 3);
  for (const child of children) {
    assert.ok(child.x + child.width <= parent.width);
    assert.ok(child.y + child.height <= parent.height);
  }
  for (const [index, left] of children.entries()) {
    for (const right of children.slice(index + 1)) {
      assert.ok(
        left.x + left.width <= right.x ||
          right.x + right.width <= left.x ||
          left.y + left.height <= right.y ||
          right.y + right.height <= left.y,
      );
    }
  }
});

test("expanded nested folder uses its actual size and preserves directed edges", () => {
  const paths = [
    "pages/deep/A.tsx",
    "pages/deep/B.tsx",
    "pages/deep/C.tsx",
    "pages/Root.tsx",
    "services/api.ts",
  ];
  const many = paths.map((path) => ({
    id: path,
    path,
    name: path.split("/").at(-1),
    type: "class",
    x: 0,
    y: 0,
  }));
  const relation = [
    { source: paths[0], target: paths[4], relation: "import" },
    { source: paths[3], target: paths[4], relation: "import" },
  ];
  const expanded = buildFolderOverview(
    many,
    relation,
    1,
    new Set(["module:pages", "module:pages/deep"]),
  );
  const parent = expanded.nodes.find((node) => node.id === "module:pages");
  const nested = expanded.nodes.find((node) => node.id === "module:pages/deep");
  const sibling = expanded.nodes.find((node) => node.id === paths[3]);
  assert.ok(nested.width > sibling.width);
  assert.ok(nested.height > sibling.height);
  assert.ok(nested.x + nested.width <= parent.width);
  assert.ok(nested.y + nested.height <= parent.height);
  assert.ok(
    nested.x + nested.width <= sibling.x ||
      sibling.x + sibling.width <= nested.x ||
      nested.y + nested.height <= sibling.y ||
      sibling.y + sibling.height <= nested.y,
  );
  assert.equal(edge(expanded, paths[0], "module:services").count, 1);
  assert.equal(edge(expanded, paths[3], "module:services").count, 1);
  const collapsed = buildFolderOverview(many, relation, 1);
  assert.equal(edge(collapsed, "module:pages", "module:services").count, 2);
});

test("unconnected top-level nodes form a grid using their actual sizes", () => {
  const nodes = Array.from({ length: 6 }, (_, index) => ({
    id: `node-${index}`,
    width: index === 0 ? 350 : 180,
    height: index === 1 ? 200 : 58,
  }));
  const positions = layoutCodeMap(nodes, []);
  assert.equal(new Set(nodes.map((node) => positions.get(node.id).x)).size, 3);
  for (const [index, left] of nodes.entries()) {
    const a = positions.get(left.id);
    for (const right of nodes.slice(index + 1)) {
      const b = positions.get(right.id);
      assert.ok(
        a.x + left.width <= b.x ||
          b.x + right.width <= a.x ||
          a.y + left.height <= b.y ||
          b.y + right.height <= a.y,
      );
    }
  }
});
