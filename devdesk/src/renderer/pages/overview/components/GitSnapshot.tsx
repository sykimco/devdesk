import { Icon } from "../../../shared/components/ui";
import styles from "../OverviewPage.module.css";

const changes = [
  { label: "Modified", value: 3, symbol: "▤", tone: "amber" },
  { label: "Added", value: 1, symbol: "⊕", tone: "green" },
  { label: "Deleted", value: 0, symbol: "⊖", tone: "red" },
  { label: "Untracked", value: 1, symbol: "▧", tone: "neutral" },
] as const;

function GitSnapshot() {
  return (
    <section className={styles.panel} aria-labelledby="git-snapshot-title">
      <div className={styles.panelHeading}>
        <h2 className={styles.panelTitle} id="git-snapshot-title">
          <span className={styles.blueIcon}>
            <Icon name="git" size={19} />
          </span>{" "}
          Git Snapshot
        </h2>
        <span className={styles.activePill}>● Clean Working Directory</span>
      </div>
      <div className={styles.gitSummary}>
        <div className={styles.lastCommit}>
          <small>마지막 커밋</small>
          <strong>feat: 상태 이상 시스템 구조 구현</strong>
          <span>a3f8c6d　 ·　 3일 전</span>
        </div>
        <button type="button" className={styles.ghostLink}>
          View in Git →
        </button>
        <div className={styles.remoteSummary}>
          <small>origin/feat/battle-status</small>
          <span>↑ Ahead 2</span>
          <span>↓ Behind 0</span>
        </div>
      </div>
      <dl className={styles.changeGrid}>
        {changes.map((change) => (
          <div key={change.label} className={styles.changeTile}>
            <span className={styles[change.tone]}>{change.symbol}</span>
            <dt>{change.label}</dt>
            <dd>{change.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default GitSnapshot;
