import styles from "./RecentActivitySection.module.css";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../utils/formatDuration";

export type RecentWorkEntry = {
  projectId: string;
  projectName: string;
  workDate: string;
  totalSeconds: number;
};

type RecentActivitySectionProps = {
  entries: RecentWorkEntry[];
  todaySeconds: number;
  todayProjectCount: number;
  onOpenWork: (projectId: string) => void;
};

export default function RecentActivitySection({
  entries,
  todaySeconds,
  todayProjectCount,
  onOpenWork,
}: RecentActivitySectionProps) {
  return (
    <div className={styles.activityGrid}>
      <section>
        <SectionHeader title="Recent Work" />
        <Card className={styles.sessionList}>
          {entries.length > 0 ? (
            entries.map((entry) => (
              <button
                key={`${entry.projectId}-${entry.workDate}`}
                type="button"
                onClick={() => onOpenWork(entry.projectId)}
                className={styles.sessionItem}
              >
                <p className={styles.sessionProject}>{entry.projectName}</p>
                <p className={styles.sessionMeta}>
                  {entry.workDate} / {formatDuration(entry.totalSeconds)}
                </p>
              </button>
            ))
          ) : (
            <EmptyState message="No time tracked yet" />
          )}
        </Card>
      </section>
      <section>
        <SectionHeader title="Today" />
        <Card className={styles.summaryCard}>
          <p className={styles.summaryValue}>{formatDuration(todaySeconds)}</p>
          <p className={styles.summaryLabel}>
            {todayProjectCount > 0
              ? `${todayProjectCount} projects tracked today`
              : "No project tracked today"}
          </p>
        </Card>
      </section>
    </div>
  );
}
