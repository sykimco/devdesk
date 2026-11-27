const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  module._compile(code, filename);
};

const { TimeTrackerService } = require("./timeTrackerService.ts");

function createStore() {
  const rows = new Map();
  return {
    addSeconds(projectId, date, seconds) {
      const key = `${projectId}:${date}`;
      rows.set(key, (rows.get(key) ?? 0) + seconds);
    },
    getSeconds(projectId, date) {
      return rows.get(`${projectId}:${date}`) ?? 0;
    },
    list(projectId) {
      return [...rows]
        .filter(([key]) => key.startsWith(`${projectId}:`))
        .map(([key, totalSeconds]) => ({
          workDate: key.slice(projectId.length + 1),
          totalSeconds,
        }));
    },
  };
}

test("saves active seconds without counting paused time or duplicating interval writes", () => {
  const store = createStore();
  let now = new Date(2026, 10, 27, 10, 0, 0).getTime();
  const tracker = new TimeTrackerService(store, () => now);
  tracker.start("p1");
  now += 65_500;
  assert.equal(tracker.snapshot("p1").totalSeconds, 65);
  tracker.flush();
  tracker.flush();
  assert.equal(store.getSeconds("p1", "2026-11-27"), 65);
  now += 500;
  tracker.pause("p1");
  assert.equal(store.getSeconds("p1", "2026-11-27"), 66);
  now += 60_000;
  assert.equal(tracker.snapshot("p1").totalSeconds, 66);
  tracker.start("p1");
  now += 4_000;
  tracker.pause("p1");
  assert.equal(store.getSeconds("p1", "2026-11-27"), 70);
  assert.equal(tracker.snapshot("p2").totalSeconds, 0);
});

test("splits work at local midnight and restarts paused with saved totals", () => {
  const store = createStore();
  let now = new Date(2026, 10, 27, 23, 59, 50).getTime();
  const tracker = new TimeTrackerService(store, () => now);
  tracker.start("p1");
  now = new Date(2026, 10, 28, 0, 0, 10).getTime();
  assert.equal(tracker.snapshot("p1").totalSeconds, 10);
  tracker.flush();
  assert.equal(store.getSeconds("p1", "2026-11-27"), 10);
  assert.equal(store.getSeconds("p1", "2026-11-28"), 10);
  tracker.pause("p1");
  const restarted = new TimeTrackerService(store, () => now);
  assert.equal(restarted.snapshot("p1").isRunning, false);
  assert.equal(restarted.snapshot("p1").totalSeconds, 10);
});

test("carries fractional seconds across midnight without losing total work", () => {
  const store = createStore();
  let now = new Date(2026, 10, 27, 23, 59, 59, 500).getTime();
  const tracker = new TimeTrackerService(store, () => now);
  tracker.start("p1");
  now = new Date(2026, 10, 28, 0, 0, 0, 500).getTime();
  tracker.pause("p1");
  assert.equal(store.getSeconds("p1", "2026-11-27"), 0);
  assert.equal(store.getSeconds("p1", "2026-11-28"), 1);
});

test("paused time stays on the previous date after midnight", () => {
  const store = createStore();
  let now = new Date(2026, 10, 27, 23, 59, 50).getTime();
  const tracker = new TimeTrackerService(store, () => now);
  tracker.start("p1");
  now += 5_000;
  tracker.pause("p1");
  now = new Date(2026, 10, 28, 0, 0, 10).getTime();
  assert.equal(tracker.snapshot("p1").totalSeconds, 0);
  assert.equal(store.getSeconds("p1", "2026-11-27"), 5);
});
