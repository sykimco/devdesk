import assert from "node:assert/strict";
import test from "node:test";
import { activityLevel, buildCalendarCells } from "./activityLevels.ts";

test("기록이 없으면 0 단계", () => {
  assert.equal(activityLevel(0, 7200), 0);
  assert.equal(activityLevel(-10, 7200), 0);
});

test("최대값을 3등분해 단계를 나눈다", () => {
  assert.equal(activityLevel(1200, 7200), 1);
  assert.equal(activityLevel(3600, 7200), 2);
  assert.equal(activityLevel(7200, 7200), 3);
});

test("아주 적은 시간도 1 단계는 된다", () => {
  assert.equal(activityLevel(1, 36000), 1);
});

test("최대값이 0 이면 전부 0 단계", () => {
  assert.equal(activityLevel(100, 0), 0);
});

test("1일의 요일만큼 앞을 빈 칸으로 채운다", () => {
  // 2026-12-01 은 화요일이므로 앞에 2칸이 빈다.
  const cells = buildCalendarCells("2026-12", [], "2026-12-21");
  assert.equal(cells[0], null);
  assert.equal(cells[1], null);
  assert.equal(cells[2].day, 1);
  assert.equal(cells.length, 2 + 31);
});

test("같은 날짜가 여러 건이면 합친다", () => {
  const cells = buildCalendarCells(
    "2026-12",
    [
      { workDate: "2026-12-03", totalSeconds: 1800 },
      { workDate: "2026-12-03", totalSeconds: 1800 },
    ],
    "2026-12-21",
  );
  const third = cells.find((cell) => cell && cell.day === 3);
  assert.equal(third.totalSeconds, 3600);
  assert.equal(third.level, 3);
});

test("오늘 이후는 isFuture 가 참", () => {
  const cells = buildCalendarCells("2026-12", [], "2026-12-21");
  assert.equal(cells.find((cell) => cell && cell.day === 21).isFuture, false);
  assert.equal(cells.find((cell) => cell && cell.day === 22).isFuture, true);
});

test("2월 윤년 일수를 반영한다", () => {
  assert.equal(
    buildCalendarCells("2028-02", [], "2028-02-10").filter(Boolean).length,
    29,
  );
});
