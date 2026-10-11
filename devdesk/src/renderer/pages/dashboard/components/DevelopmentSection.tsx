import styles from './DevelopmentSection.module.css';
import type { Project, Session, Todo } from '../../../shared/types/models';
import { Card, SectionHeader } from '../../../shared/components/ui';

type DevelopmentSectionProps = {
  project?: Project;
  currentTodo?: Todo;
  lastSession?: Session;
  codeNodeCount: number;
  codeEdgeCount: number;
  onOpenCodeMap: () => void;
};

export default function DevelopmentSection({
  project,
  currentTodo,
  lastSession,
  codeNodeCount,
  codeEdgeCount,
  onOpenCodeMap,
}: DevelopmentSectionProps) {
  return (
    <section>
      <SectionHeader title={project ? `${project.name} · Development` : 'Development'} />
      <Card className={styles.developmentCard}>
        <p className={styles.progressNote}>Progress is calculated from TODO status.</p>
        <div className={styles.detailGrid}>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Current TODO</p>
            <p className={styles.currentTodo}>{currentTodo?.text ?? 'No open TODO'}</p>
            <p className={styles.todoStatus}>{currentTodo ? 'TODO' : 'DONE'}</p>
          </Card>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Last Development</p>
            <p className={styles.detailValue}>{lastSession?.startedAt ?? 'No session'}</p>
            <p className={styles.detailMeta}>
              {lastSession ? `${lastSession.duration} · ${lastSession.changedFiles.length} files changed` : 'No changes recorded'}
            </p>
          </Card>
        </div>
        <Card className={styles.detailCard}>
          <p className={styles.detailLabel}>Git</p>
          <p className={styles.detailValue}>{project?.branch ?? 'No project'}</p>
          <p className={styles.detailMeta}>
            {lastSession ? `${lastSession.changedFiles.length} files in last sample session` : 'No session data'}
          </p>
        </Card>
        <div className={styles.detailGrid}>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Code Analysis</p>
            <p className={styles.detailValue}>{codeNodeCount} nodes · {codeEdgeCount} dependencies</p>
            <button type="button" onClick={onOpenCodeMap} className={styles.codeMapLink}>
              Open sample Code Map →
            </button>
          </Card>
          <Card className={styles.detailCard}>
            <p className={styles.detailLabel}>Data Analysis</p>
            <p className={styles.emptyAnalysis}>No analysis data yet</p>
          </Card>
        </div>
      </Card>
    </section>
  );
}
