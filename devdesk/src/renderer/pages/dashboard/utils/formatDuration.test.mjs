import assert from "node:assert/strict";
import test from "node:test";
import { formatDuration } from "./formatDuration.ts";

test("1분 미만은 0m 으로 표시한다", () => {
  assert.equal(formatDuration(0), "0m");
  assert.equal(formatDuration(59), "0m");
});

test("1시간 미만은 분만 표시한다", () => {
  assert.equal(formatDuration(60), "1m");
  assert.equal(formatDuration(3599), "59m");
});

test("1시간 이상은 시간과 분을 함께 표시한다", () => {
  assert.equal(formatDuration(3600), "1h 0m");
  assert.equal(formatDuration(4800), "1h 20m");
});

test("음수와 잘못된 값은 0m 으로 처리한다", () => {
  assert.equal(formatDuration(-100), "0m");
  assert.equal(formatDuration(Number.NaN), "0m");
});
