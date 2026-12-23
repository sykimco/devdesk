import assert from "node:assert/strict";
import test from "node:test";
import { relativeTime } from "./relativeTime.ts";

const now = new Date("2026-12-21T16:00:00+09:00");
const ago = (ms) => new Date(now.getTime() - ms).toISOString();

test("1분 미만은 방금", () => {
  assert.equal(relativeTime(ago(30_000), now), "방금");
});

test("분과 시간 단위", () => {
  assert.equal(relativeTime(ago(5 * 60_000), now), "5분 전");
  assert.equal(relativeTime(ago(2 * 3600_000), now), "2시간 전");
});

test("하루 전은 어제", () => {
  assert.equal(relativeTime(ago(25 * 3600_000), now), "어제");
});

test("일, 개월, 년 단위", () => {
  assert.equal(relativeTime(ago(5 * 86400_000), now), "5일 전");
  assert.equal(relativeTime(ago(70 * 86400_000), now), "2개월 전");
  assert.equal(relativeTime(ago(400 * 86400_000), now), "1년 전");
});

test("미래 시각과 잘못된 값은 안전하게 처리한다", () => {
  assert.equal(relativeTime(ago(-60_000), now), "방금");
  assert.equal(relativeTime("not-a-date", now), "");
});
