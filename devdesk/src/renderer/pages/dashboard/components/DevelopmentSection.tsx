import styles from "./DevelopmentSection.module.css";
import type {
  ProjectRecord,
  TodoRecord,
} from "../../../../main/database/projectRepository";
import type { DailyWorkTime } from "../../../shared/types/timeTracker";
import type { GitDashboard } from "../../../shared/types/git";
import { Card, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../utils/formatDuration";

type DevelopmentSectionProps = {
  project?: ProjectRecord;
  currentTodo?: TodoRecord;
  lastWork?: DailyWorkTime;
  git: GitDashboard | null;
  gitLoading: boolean;
  onOpenCodeMap: () => void;
};

export default function DevelopmentSection({
  project,
  currentTodo,
  lastWork,
  git,
  gitLoading,
  onOpenCodeMap,
}: DevelopmentSectionProps) {
  const gitBranch = gitLoading
    ? "Loading"
    : git?.info.isRepo
      ? (git.info.branch ?? "No branch")
      : "Not a Git repository";

  const gitMeta = gitLoading
    ? "Reading repository"
    : git?.info.isRepo
      ? `${git.files.length} changed files / ${git.totalCommits} commits`
      : "No repository data";

  return (
    <section>
      <SectionHeader
        title={project ? `${project.name} Development` : "Development"}
      />
      <Card className={styles.developmentCard}>
        <p className={styles.progressNote}>
          Progress is calculated from TODO status.
        </p>
        <div className={styles.detailGrid}>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Current TODO</p>
            <p className={styles.currentTodo}>
              {currentTodo?.text ?? "No open TODO"}
            </p>
            <p className={styles.todoStatus}>{currentTodo ? "TODO" : "DONE"}</p>
          </Card>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Last Development</p>
            <p className={styles.detailValue}>
              {lastWork?.workDate ?? "No record"}
            </p>
            <p className={styles.detailMeta}>
              {lastWork
                ? `${formatDuration(lastWork.totalSeconds)} tracked`
                : "No time tracked yet"}
            </p>
          </Card>
        </div>
        <Card className={styles.detailCard}>
          <p className={styles.detailLabel}>Git</p>
          <p className={styles.detailValue}>{gitBranch}</p>
          <p className={styles.detailMeta}>{gitMeta}</p>
        </Card>
        <Card className={styles.detailCard}>
          <p className={styles.detailLabel}>Code Analysis</p>
          <p className={styles.emptyAnalysis}>
            Import graph for the selected project
          </p>
          <button
            type="button"
            onClick={onOpenCodeMap}
            className={styles.codeMapLink}
            disabled={!project}
          >
            Open Code Map →
          </button>
        </Card>
      </Card>
    </section>
  );
}
