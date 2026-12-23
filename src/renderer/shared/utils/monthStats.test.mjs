import assert from "node:assert/strict";
import test from "node:test";
import {
    activeDayCount,
    dailyTotals,
    projectBreakdown,
    projectTotals,
    elapsedDayCount,
  monthDateKeys,
  recentDateKeys,
  tickLabel,
    toDateKey,
  weekTotals,
} from "./monthStats.ts";

const entry = (projectId, workDate, totalSeconds) => ({
    projectId,
    projectName: projectId.toUpperCase(),
    workDate,
    totalSeconds,
});

test("toDateKey 는 로컬 기준 YYYY-MM-DD 를 만든다", () => {
    assert.equal(toDateKey(new Date(2026, 11, 5)), "2026-12-05");
});

test("monthDateKeys 는 그 달 1일부터 말일까지 만든다", () => {
  const keys = monthDateKeys(new Date(2026, 11, 20));
  assert.equal(keys.length, 31);
  assert.equal(keys[0], "2026-12-01");
  assert.equal(keys.at(-1), "2026-12-31");
});

test("monthDateKeys 는 2월 윤년 여부를 반영한다", () => {
  assert.equal(monthDateKeys(new Date(2026, 1, 10)).length, 28);
  assert.equal(monthDateKeys(new Date(2028, 1, 10)).length, 29);
});

test("elapsedDayCount 는 오늘까지 지난 일수를 센다", () => {
  assert.equal(elapsedDayCount(new Date(2026, 11, 20)), 20);
  assert.equal(elapsedDayCount(new Date(2026, 11, 1)), 1);
});

test("dailyTotals 는 같은 날을 합치고 빈 날을 0 으로 채운다", () => {
    const result = dailyTotals(
        [entry("a", "2026-12-19", 600), entry("b", "2026-12-19", 300)],
        ["2026-12-18", "2026-12-19"],
    );
    assert.deepEqual(result, [
        { workDate: "2026-12-18", totalSeconds: 0 },
        { workDate: "2026-12-19", totalSeconds: 900 },
    ]);
});

test("projectTotals 는 프로젝트별로 합치고 많은 순으로 정렬한다", () => {
    const result = projectTotals([
        entry("a", "2026-12-18", 600),
        entry("b", "2026-12-18", 1800),
        entry("a", "2026-12-19", 600),
    ]);
    assert.deepEqual(result.map((item) => item.projectId), ["b", "a"]);
    assert.equal(result[0].totalSeconds, 1800);
    assert.equal(result[1].totalSeconds, 1200);
});

test("activeDayCount 는 기록이 있는 날만 세고 중복을 제거한다", () => {
    const entries = [
        entry("a", "2026-12-18", 600),
        entry("b", "2026-12-18", 600),
        entry("a", "2026-12-19", 0),
        entry("a", "2026-11-30", 600),
    ];
    assert.equal(activeDayCount(entries, "2026-12"), 1);
});
test("recentDateKeys 는 오늘까지 거슬러 days 개를 오래된 순으로 만든다", () => {
  const keys = recentDateKeys(3, new Date(2026, 11, 20));
  assert.deepEqual(keys, ["2026-12-18", "2026-12-19", "2026-12-20"]);
});

test("recentDateKeys 는 달을 넘어가도 이어진다", () => {
  const keys = recentDateKeys(2, new Date(2027, 0, 1));
  assert.deepEqual(keys, ["2026-12-31", "2027-01-01"]);
});

test("tickLabel 은 1일과 말일, 5일 간격만 표시한다", () => {
  assert.equal(tickLabel(1, 31), "1");
  assert.equal(tickLabel(5, 31), "5");
  assert.equal(tickLabel(31, 31), "31");
  assert.equal(tickLabel(7, 31), null);
});

test("tickLabel 은 말일에 너무 붙은 눈금을 숨긴다", () => {
  assert.equal(tickLabel(30, 31), null);
  assert.equal(tickLabel(30, 32), "30");
});

const breakdownEntries = [
  entry("a", "2026-12-18", 3000),
  entry("b", "2026-12-18", 600),
  entry("b", "2026-12-19", 1200),
  entry("c", "2026-12-19", 300),
  entry("d", "2026-12-20", 200),
];

test("projectBreakdown 은 날짜가 없으면 이번 달 전체를 많은 순으로 나눈다", () => {
  const result = projectBreakdown(breakdownEntries, null, 3);
  assert.deepEqual(
    result.rows.map((item) => [item.projectId, item.totalSeconds]),
    [["a", 3000], ["b", 1800], ["c", 300]],
  );
  assert.equal(result.totalSeconds, 5300);
  assert.equal(result.hiddenCount, 1);
  assert.equal(result.hiddenSeconds, 200);
});

test("projectBreakdown 은 기록 없는 날에도 줄을 0 으로 남긴다", () => {
  const result = projectBreakdown(breakdownEntries, "2026-12-01", 3);
  assert.deepEqual(result.rows.map((item) => item.totalSeconds), [0, 0, 0]);
  assert.equal(result.totalSeconds, 0);
  assert.equal(result.hiddenCount, 0);
});

test("projectBreakdown 은 상한을 넘어도 그날 한 프로젝트를 먼저 남긴다", () => {
  const result = projectBreakdown(breakdownEntries, "2026-12-20", 3);
  assert.ok(result.rows.some((item) => item.projectId === "d" && item.totalSeconds === 200));
  assert.equal(result.rows.length, 3);
  assert.equal(result.hiddenCount, 0);
});

test("projectBreakdown 은 기록이 없으면 빈 줄을 돌려준다", () => {
  const result = projectBreakdown([], null, 3);
  assert.deepEqual(result.rows, []);
  assert.equal(result.totalSeconds, 0);
});

test("weekTotals 는 달력 줄대로 나누고 다른 달 기록은 뺀다", () => {
  const result = weekTotals("2026-12", [
    { workDate: "2026-11-30", totalSeconds: 999 },
    { workDate: "2026-12-05", totalSeconds: 100 },
    { workDate: "2026-12-06", totalSeconds: 200 },
    { workDate: "2026-12-12", totalSeconds: 300 },
    { workDate: "2026-12-31", totalSeconds: 400 },
  ]);
  assert.deepEqual(
    result.map((week) => [week.startDay, week.endDay, week.totalSeconds]),
    [[1, 5, 100], [6, 12, 500], [13, 19, 0], [20, 26, 0], [27, 31, 400]],
  );
});

test("weekTotals 는 일요일에 시작하는 28일짜리 달을 4줄로 나눈다", () => {
  const result = weekTotals("2026-02", []);
  assert.deepEqual(
    result.map((week) => [week.startDay, week.endDay]),
    [[1, 7], [8, 14], [15, 21], [22, 28]],
  );
});
