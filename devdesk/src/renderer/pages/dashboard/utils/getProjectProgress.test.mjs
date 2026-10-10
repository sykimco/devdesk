import assert from 'node:assert/strict';
import test from 'node:test';
import { getProjectProgress } from './getProjectProgress.ts';

const todo = (projectId, done) => ({
  id: `${projectId}-${done}`,
  projectId,
  text: 'Example task',
  done,
  priority: 'medium',
  createdAt: '2026-10-10',
});

test('returns zero when the project has no TODOs', () => {
  assert.deepEqual(getProjectProgress('a', []), { completed: 0, total: 0, percent: 0 });
});

test('returns 100 percent when every TODO is done', () => {
  assert.deepEqual(getProjectProgress('a', [todo('a', true), todo('a', true)]), {
    completed: 2,
    total: 2,
    percent: 100,
  });
});

test('rounds partial progress to the nearest percent', () => {
  assert.deepEqual(getProjectProgress('a', [todo('a', true), todo('a', false), todo('a', false)]), {
    completed: 1,
    total: 3,
    percent: 33,
  });
});

test('excludes TODOs from other projects', () => {
  assert.deepEqual(getProjectProgress('a', [todo('a', true), todo('b', false)]), {
    completed: 1,
    total: 1,
    percent: 100,
  });
});
