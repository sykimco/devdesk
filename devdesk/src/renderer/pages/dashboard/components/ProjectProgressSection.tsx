import styles from "./ProjectProgressSection.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../../main/database/projectRepository";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";
import { getProjectProgress } from "../utils/getProjectProgress";

type ProjectProgressSectionProps = {
  projects: ProjectRecord[];
  todos: TodoRecord[];
  onOpenProject: (projectId: string) => void;
};

/** 경로 전체 대신 마지막 폴더 이름만 보여준다. */
function folderName(projectPath: string): string {
  const segments = projectPath.split(/[\\/]/).filter(Boolean);
  return segments[segments.length - 1] ?? projectPath;
}

export default function ProjectProgressSection({
  projects,
  todos,
  onOpenProject,
}: ProjectProgressSectionProps) {
  return (
    <section>
      <SectionHeader title="Projects" />
      {projects.length === 0 && (
        <EmptyState
          message="고정한 프로젝트가 없습니다."
          hint="Projects 에서 프로젝트를 고정하면 여기에 표시됩니다."
        />
      )}
      <div className={styles.projectGrid}>
        {projects.map((project) => {
          const progress = getProjectProgress(project.id, todos);
          return (
            <Card
              key={project.id}
              className={styles.projectCard}
              onClick={() => onOpenProject(project.id)}
            >
              <div className={styles.projectHeader}>
                <span className={styles.projectName}>{project.name}</span>
                <span className={styles.progressPercent}>
                  {progress.percent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${project.name} progress`}
                aria-valuenow={progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className={styles.progressTrack}
              >
                <div
                  className={styles.progressFill}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <div className={styles.projectMeta}>
                <span>
                  {progress.completed} / {progress.total} TODOs done
                </span>
                <span className={styles.branchName}>
                  {folderName(project.projectPath)}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
