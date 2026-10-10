import styles from './RecentActivitySection.module.css';
import type { ErrorEntry, Session } from '../../../shared/types/models';
import { Card, SectionHeader } from '../../../shared/components/ui';

type RecentActivitySectionProps = {
  sessions: Session[];
  recentError?: ErrorEntry;
  onOpenSessions: () => void;
};

export default function RecentActivitySection({ sessions, recentError, onOpenSessions }: RecentActivitySectionProps) {
  return (
    <div className={styles.div}>
      <section>
        <SectionHeader title="Recent Sessions" />
        <Card className={styles.card}>
          {sessions.map((session) => (
            <button key={session.id} type="button" onClick={onOpenSessions} className={styles.button}>
              <p className={styles.text}>{session.projectName}</p>
              <p className={styles.text2}>{session.startedAt.split(' ')[0]} · {session.duration}</p>
            </button>
          ))}
        </Card>
      </section>
      <section>
        <SectionHeader title="Latest Error" />
        {recentError && (
          <Card className={styles.card2}>
            <p className={styles.text3}>{recentError.title}</p>
            <p className={styles.text4}>Solved {recentError.solvedAt}</p>
            <div className={styles.div2}>
              {recentError.tags.map((tag) => (
                <span key={tag} className={styles.label}>{tag}</span>
              ))}
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
