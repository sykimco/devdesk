import styles from "./OpenTodosSection.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../../main/database/projectRepository";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";

type OpenTodosSectionProps = {
  todos: TodoRecord[];
  projects: ProjectRecord[];
  onOpenTodo: (projectId: string) => void;
};

export default function OpenTodosSection({
  todos,
  projects,
  onOpenTodo,
}: OpenTodosSectionProps) {
  return (
    <section>
      <SectionHeader title="Open TODOs" />
      <Card className={styles.todoCard}>
        {todos.length > 0 ? (
          <div className={styles.todoList}>
            {todos.map((todo) => {
              const project = projects.find(
                (item) => item.id === todo.projectId,
              );
              return (
                <button
                  key={todo.id}
                  type="button"
                  onClick={() => onOpenTodo(todo.projectId)}
                  className={styles.todoItem}
                >
                  <span aria-hidden="true" className={styles.checkboxIcon} />
                  <span className={styles.todoContent}>
                    <span className={styles.todoText}>{todo.text}</span>
                    <span className={styles.projectName}>
                      {project?.name ?? "Project"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState message="All done" />
        )}
      </Card>
    </section>
  );
}
