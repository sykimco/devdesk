import assert from "node:assert/strict";
import test from "node:test";
import { reorder } from "./reorder.ts";

test("앞 항목을 뒤로 옮긴다", () => {
  assert.deepEqual(reorder(["a", "b", "c"], 0, 2), ["b", "c", "a"]);
});

test("뒤 항목을 앞으로 옮긴다", () => {
  assert.deepEqual(reorder(["a", "b", "c"], 2, 0), ["c", "a", "b"]);
});

test("같은 자리로 옮기면 원본을 그대로 돌려준다", () => {
  const list = ["a", "b"];
  assert.equal(reorder(list, 1, 1), list);
});

test("범위를 벗어나면 원본을 그대로 돌려준다", () => {
  const list = ["a", "b"];
  assert.equal(reorder(list, -1, 0), list);
  assert.equal(reorder(list, 0, 5), list);
});

test("원본 배열을 바꾸지 않는다", () => {
  const list = ["a", "b", "c"];
  reorder(list, 0, 2);
  assert.deepEqual(list, ["a", "b", "c"]);
});
