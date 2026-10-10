import type { Todo } from '../../../shared/types/models';

export function getProjectProgress(projectId: string, todos: Todo[]) {
  const projectTodos = todos.filter((todo) => todo.projectId === projectId);
  const completed = projectTodos.filter((todo) => todo.done).length;
  const total = projectTodos.length;

  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
