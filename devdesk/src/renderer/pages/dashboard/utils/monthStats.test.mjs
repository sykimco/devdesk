import assert from "node:assert/strict";
import test from "node:test";
import {
    activeDayCount,
    dailyTotals,
    projectTotals,
    elapsedDayCount,
  monthDateKeys,
    toDateKey,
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