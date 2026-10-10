import styles from './ProjectProgressSection.module.css';
import type { Project, Todo } from '../../../shared/types/models';
import { Card, EmptyState, SectionHeader } from '../../../shared/components/ui';
import { getProjectProgress } from '../utils/getProjectProgress';

type ProjectProgressSectionProps = {
  projects: Project[];
  todos: Todo[];
  onOpenProject: (projectId: string) => void;
};

export default function ProjectProgressSection({ projects, todos, onOpenProject }: ProjectProgressSectionProps) {
  return (
    <section>
      <SectionHeader title="Projects" />
      <div className={styles.div}>
        {projects.map((project) => {
          const progress = getProjectProgress(project.id, todos);
          return (
            <Card key={project.id} className={styles.card} onClick={() => onOpenProject(project.id)}>
              <div className={styles.div2}>
                <span className={styles.label}>{project.name}</span>
                <span className={styles.label2}>{progress.percent}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${project.name} progress`}
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className={styles.div3}
              >
                <div className={styles.div4} style={{ width: `${progress.percent}%` }} />
              </div>
              <div className={styles.div5}>
                <span>{progress.completed} / {progress.total} TODOs done</span>
                <span className={styles.label3}>{project.branch}</span>
              </div>
            </Card>
          );
        })}
        {projects.length === 0 && <Card><EmptyState message="No active projects" /></Card>}
      </div>
    </section>
  );
}
