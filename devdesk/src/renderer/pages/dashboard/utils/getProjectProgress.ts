/** 진행률 계산에 필요한 최소 정보. SQLite 의 TodoRecord 가 그대로 들어온다. */
type TodoProgressInput = {
  projectId?: string;
  done: boolean;
};

export function getProjectProgress(
  projectId: string,
  todos: TodoProgressInput[],
) {
  const projectTodos = todos.filter((todo) => todo.projectId === projectId);
  const completed = projectTodos.filter((todo) => todo.done).length;
  const total = projectTodos.length;

  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
