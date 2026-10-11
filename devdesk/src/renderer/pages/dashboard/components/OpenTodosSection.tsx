import styles from './OpenTodosSection.module.css';
import type { Project, Todo } from '../../../shared/types/models';
import { Card, EmptyState, PriorityDot, SectionHeader } from '../../../shared/components/ui';

type OpenTodosSectionProps = {
  todos: Todo[];
  projects: Project[];
  onOpenTodos: () => void;
};

export default function OpenTodosSection({ todos, projects, onOpenTodos }: OpenTodosSectionProps) {
  return (
    <section>
      <SectionHeader title="Open TODOs" />
      <Card className={styles.todoCard}>
        {todos.length > 0 ? (
          <div className={styles.todoList}>
            {todos.map((todo) => {
              const project = projects.find((item) => item.id === todo.projectId);
              return (
                <button
                  key={todo.id}
                  type="button"
                  onClick={onOpenTodos}
                  className={styles.todoItem}
                >
                  <span aria-hidden="true" className={styles.checkboxIcon} />
                  <span className={styles.todoContent}>
                    <span className={styles.todoText}>{todo.text}</span>
                    <span className={styles.projectName}>{project?.name ?? 'Project'}</span>
                  </span>
                  <PriorityDot priority={todo.priority} />
                </button>
              );
            })}
          </div>
        ) : <EmptyState message="All done" />}
      </Card>
    </section>
  );
}
