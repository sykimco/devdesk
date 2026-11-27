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

const {
  timeTrackerSlice,
  startTracking,
  pauseTracking,
} = require("./timeTrackerSlice.ts");
const { formatDuration, getTodayElapsedMs } = require("./timeTracker.ts");

test("timer counts only active time and stays separate for each project", () => {
  const start = new Date(2026, 10, 27, 10, 0, 0).getTime();
  let state = timeTrackerSlice.reducer(
    undefined,
    startTracking({ projectId: "p1", now: start }),
  );
  assert.equal(getTodayElapsedMs(state.byProject.p1, start + 65_000), 65_000);
  state = timeTrackerSlice.reducer(
    state,
    pauseTracking({ projectId: "p1", now: start + 65_000 }),
  );
  assert.equal(getTodayElapsedMs(state.byProject.p1, start + 600_000), 65_000);
  state = timeTrackerSlice.reducer(
    state,
    startTracking({ projectId: "p1", now: start + 600_000 }),
  );
  assert.equal(getTodayElapsedMs(state.byProject.p1, start + 635_000), 100_000);
  assert.equal(getTodayElapsedMs(state.byProject.p2, start + 635_000), 0);
  assert.equal(formatDuration(100_000), "0h 01m 40s");
});

test("timer resets today's display across local midnight", () => {
  const start = new Date(2026, 10, 27, 23, 59, 50).getTime();
  let state = timeTrackerSlice.reducer(
    undefined,
    startTracking({ projectId: "p1", now: start }),
  );
  const afterMidnight = new Date(2026, 10, 28, 0, 0, 10).getTime();
  assert.equal(getTodayElapsedMs(state.byProject.p1, afterMidnight), 10_000);
  state = timeTrackerSlice.reducer(
    state,
    pauseTracking({ projectId: "p1", now: afterMidnight }),
  );
  assert.equal(
    getTodayElapsedMs(state.byProject.p1, afterMidnight + 60_000),
    10_000,
  );
});
