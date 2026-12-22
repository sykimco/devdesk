import styles from "./ProjectProgressSection.module.css";
import { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../app/store";
import { PinLimitModal } from "../../../features/projects/PinLimitModal";
import { setProjectPinned } from "../../../features/projects/projectSlice";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../../main/database/projectRepository";
import { Card, EmptyState, Icon, SectionHeader } from "../../../shared/components/ui";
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
  const dispatch = useDispatch<AppDispatch>();
  const [pinTarget, setPinTarget] = useState<ProjectRecord | null>(null);
  const [pinError, setPinError] = useState("");

  async function togglePin(project: ProjectRecord) {
    setPinError("");
    try {
      const result = await dispatch(
        setProjectPinned({ projectId: project.id, pinned: !project.pinnedAt }),
      ).unwrap();
      if (!result.ok) setPinTarget(project);
    } catch {
      setPinError("프로젝트 고정 상태를 변경하지 못했습니다.");
    }
  }

  return (
    <section>
      <SectionHeader title="Projects" />
      {projects.length === 0 && (
        <EmptyState
          message="등록한 프로젝트가 없습니다."
          hint="New Project에서 프로젝트를 추가할 수 있습니다."
        />
      )}
      {pinError && <p role="alert">{pinError}</p>}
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
                <button
                  type="button"
                  className={styles.pinButton}
                  aria-label={`${project.name} ${project.pinnedAt ? "고정 해제" : "고정"}`}
                  aria-pressed={Boolean(project.pinnedAt)}
                  onClick={(event) => {
                    event.stopPropagation();
                    void togglePin(project);
                  }}
                >
                  <Icon name={project.pinnedAt ? "pinFilled" : "pin"} size={15} />
                </button>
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
      {pinTarget && <PinLimitModal project={pinTarget} onClose={() => setPinTarget(null)} />}
    </section>
  );
}
