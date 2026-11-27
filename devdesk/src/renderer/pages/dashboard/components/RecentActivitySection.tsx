import styles from "./RecentActivitySection.module.css";
import type { ErrorEntry, Session } from "../../../shared/types/models";
import { Card, SectionHeader } from "../../../shared/components/ui";

type RecentActivitySectionProps = {
  sessions: Session[];
  recentError?: ErrorEntry;
  onOpenSessions: () => void;
};

export default function RecentActivitySection({
  sessions,
  recentError,
  onOpenSessions,
}: RecentActivitySectionProps) {
  return (
    <div className={styles.activityGrid}>
      <section>
        <SectionHeader title="Recent Work" />
        <Card className={styles.sessionList}>
          {sessions.map((session) => (
            <button
              key={session.id}
              type="button"
              onClick={onOpenSessions}
              className={styles.sessionItem}
            >
              <p className={styles.sessionProject}>{session.projectName}</p>
              <p className={styles.sessionMeta}>
                {session.startedAt.split(" ")[0]} · {session.duration}
              </p>
            </button>
          ))}
        </Card>
      </section>
      <section>
        <SectionHeader title="Latest Error" />
        {recentError && (
          <Card className={styles.errorCard}>
            <p className={styles.errorTitle}>{recentError.title}</p>
            <p className={styles.solvedAt}>Solved {recentError.solvedAt}</p>
            <div className={styles.tagList}>
              {recentError.tags.map((tag) => (
                <span key={tag} className={styles.errorTag}>
                  {tag}
                </span>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
