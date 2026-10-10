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
      <Card className={styles.card}>
        <p className={styles.text}>Progress is calculated from TODO status.</p>
        <div className={styles.div}>
          <Card className={styles.card2}>
            <p className={styles.text2}>Current TODO</p>
            <p className={styles.text3}>{currentTodo?.text ?? 'No open TODO'}</p>
            <p className={styles.text4}>{currentTodo ? 'TODO' : 'DONE'}</p>
          </Card>
          <Card className={styles.card2}>
            <p className={styles.text2}>Last Development</p>
            <p className={styles.text5}>{lastSession?.startedAt ?? 'No session'}</p>
            <p className={styles.text6}>
              {lastSession ? `${lastSession.duration} · ${lastSession.changedFiles.length} files changed` : 'No changes recorded'}
            </p>
          </Card>
        </div>
        <Card className={styles.card2}>
          <p className={styles.text2}>Git</p>
          <p className={styles.text5}>{project?.branch ?? 'No project'}</p>
          <p className={styles.text6}>
            {lastSession ? `${lastSession.changedFiles.length} files in last sample session` : 'No session data'}
          </p>
        </Card>
        <div className={styles.div}>
          <Card className={styles.card2}>
            <p className={styles.text2}>Code Analysis</p>
            <p className={styles.text5}>{codeNodeCount} nodes · {codeEdgeCount} dependencies</p>
            <button type="button" onClick={onOpenCodeMap} className={styles.button}>
              Open sample Code Map →
            </button>
          </Card>
          <Card className={styles.card2}>
            <p className={styles.text2}>Data Analysis</p>
            <p className={styles.text7}>No analysis data yet</p>
          </Card>
        </div>
      </Card>
    </section>
  );
}
