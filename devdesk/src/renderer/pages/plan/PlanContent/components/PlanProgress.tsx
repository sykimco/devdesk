import type { PlanItem } from "../../../../shared/types/plan";
import styles from "../PlanContent.module.css";

type PlanProgressProps = {
  items: PlanItem[];
};

function PlanProgress({ items }: PlanProgressProps) {
  const completed = items.filter((item) => item.status === "completed").length;
  const inProgress = items.filter(
    (item) => item.status === "in_progress",
  ).length;
  const percent =
    items.length === 0 ? 0 : Math.round((completed / items.length) * 100);

  return (
    <section className={styles.panel} aria-labelledby="plan-progress-title">
      <h2 className={styles.sectionTitle} id="plan-progress-title">
        전체 진행률{" "}
        <span title="완료한 핵심 기능 수 / 전체 핵심 기능 수">ⓘ</span>
      </h2>
      <div className={styles.progressBody}>
        <div
          className={styles.progressRing}
          style={{ "--progress": `${percent}%` } as React.CSSProperties}
          role="img"
          aria-label={`핵심 기능 진행률 ${percent}%`}
        >
          <div>{percent}%</div>
        </div>
        <div className={styles.progressSummary}>
          <p>
            <strong>{completed}</strong> / {items.length} <span>완료</span>
          </p>
          <small>전체 버전 기준</small>
          <p className={styles.progressExplanation}>
            핵심 기능을 중심으로 한 전체 개발 계획의 진행률입니다.
          </p>
        </div>
        <dl className={styles.progressStats}>
          <div>
            <dt className={styles.green}>●</dt>
            <dd>
              <strong>{completed}</strong>
              <span>완료</span>
              <small>개 기능</small>
            </dd>
          </div>
          <div>
            <dt className={styles.blue}>◯</dt>
            <dd>
              <strong>{inProgress}</strong>
              <span>진행 중</span>
              <small>개 기능</small>
            </dd>
          </div>
          <div>
            <dt className={styles.purple}>↗</dt>
            <dd>
              <strong>—</strong>
              <span>연결된 TODO</span>
              <small>연동 예정</small>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default PlanProgress;
