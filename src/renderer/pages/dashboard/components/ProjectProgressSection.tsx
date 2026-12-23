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
import { EmptyState, Icon } from "../../../shared/components/ui";
import { CollapsibleSection } from "../../../shared/components/CollapsibleSection/CollapsibleSection";
import { getProjectProgress } from "../utils/getProjectProgress";

type ProjectProgressSectionProps = {
  projects: ProjectRecord[];
  todos: TodoRecord[];
  /** 지금 시간을 재고 있는 프로젝트. 이름 옆에 점으로 표시한다 */
  trackingProjectId: string | null;
  collapsed: boolean;
  onToggle: () => void;
  onOpenProject: (projectId: string) => void;
};

/** 프로젝트를 한 줄에 하나씩 놓는다. 막대가 세로로 정렬돼 진행률을 서로 비교할 수 있다. */
export default function ProjectProgressSection({
  projects,
  todos,
  trackingProjectId,
  collapsed,
  onToggle,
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
    <CollapsibleSection
      title="Projects"
      summary={projects.length > 0 ? `${projects.length}개` : undefined}
      collapsed={collapsed}
      onToggle={onToggle}
    >
      {projects.length === 0 ? (
        <EmptyState
          message="등록한 프로젝트가 없습니다."
          hint="New Project에서 프로젝트를 추가할 수 있습니다."
        />
      ) : (
        <>
          {pinError && (
            <p className={styles.error} role="alert">
              {pinError}
            </p>
          )}
          <ul className={styles.list}>
            {projects.map((project) => {
              const progress = getProjectProgress(project.id, todos);
              return (
                <li key={project.id}>
                  <div
                    className={styles.row}
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenProject(project.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onOpenProject(project.id);
                      }
                    }}
                  >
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
                      <Icon
                        name={project.pinnedAt ? "pinFilled" : "pin"}
                        size={13}
                      />
                    </button>
                    <span className={styles.name}>
                      <span className={styles.nameText}>{project.name}</span>
                      {trackingProjectId === project.id && (
                        <span
                          className={styles.tracking}
                          role="img"
                          aria-label="측정 중"
                        />
                      )}
                    </span>
                    <span
                      role="progressbar"
                      aria-label={`${project.name} progress`}
                      aria-valuenow={progress.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className={styles.track}
                    >
                      <span
                        className={styles.fill}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </span>
                    <span className={styles.percent}>{progress.percent}%</span>
                    <span className={styles.todoCount}>
                      {progress.completed} / {progress.total}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {pinTarget && (
        <PinLimitModal
          project={pinTarget}
          onClose={() => setPinTarget(null)}
        />
      )}
    </CollapsibleSection>
  );
}
