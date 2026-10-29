import styles from "../OverviewPage.module.css";

const counts = [
  { label: "전체", value: 24, tone: "neutral" },
  { label: "완료", value: 14, tone: "green" },
  { label: "진행 중", value: 3, tone: "blue" },
  { label: "대기", value: 6, tone: "amber" },
  { label: "막힘", value: 1, tone: "red" },
] as const;

function ProjectProgress() {
  return (
    <section className={styles.panel} aria-labelledby="project-progress-title">
      <h2 className={styles.panelTitle} id="project-progress-title">
        <span className={styles.blueIcon}>▣</span> Project Progress
      </h2>
      <div className={styles.progressContent}>
        <div className={styles.progressRing} aria-label="TODO 완료율 58%">
          <div>
            <strong>58%</strong>
            <small>14 / 24 완료</small>
          </div>
        </div>
        <div className={styles.progressRight}>
          <dl className={styles.statGrid}>
            {counts.map((count) => (
              <div
                key={count.label}
                className={`${styles.statTile} ${styles[count.tone]}`}
              >
                <dt>{count.label}</dt>
                <dd>{count.value}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.mutedNote}>
            TODO 기준 진행률 (완료 / 전체) · 예시 데이터
          </p>
        </div>
      </div>
    </section>
  );
}

export default ProjectProgress;
