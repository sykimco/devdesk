import { MoreButton } from "../../../../shared/components/MoreButton";
import type { PlanItem, PlanVersion } from "../../../../shared/types/plan";
import styles from "../PlanContent.module.css";

type MilestoneTimelineProps = {
  versions: PlanVersion[];
  items: PlanItem[];
};

function MilestoneTimeline({ versions, items }: MilestoneTimelineProps) {
  return (
    <aside
      className={`${styles.panel} ${styles.timelinePanel}`}
      aria-labelledby="milestones-title"
    >
      <header className={styles.timelineHeading}>
        <h2 className={styles.sectionTitle} id="milestones-title">
          마일스톤
        </h2>
        <MoreButton label="마일스톤 더보기" />
      </header>
      <ol className={styles.timeline}>
        {versions.map((version) => {
          const features = items.filter(
            (item) => item.versionId === version.id,
          );
          const completed = features.filter(
            (item) => item.status === "completed",
          ).length;
          const isComplete =
            features.length > 0 && completed === features.length;
          const isActive = features.some((item) => item.status !== "planned");
          return (
            <li key={version.id} className={styles.timelineItem}>
              <span
                className={`${styles.timelineDot} ${isActive ? styles.activeDot : ""}`}
              />
              <div className={styles.milestoneTitle}>
                <h3>{version.name}</h3>
                <span
                  className={`${styles.statusBadge} ${isComplete ? styles.completed : isActive ? styles.in_progress : styles.planned}`}
                >
                  {isComplete ? "완료" : isActive ? "진행 중" : "예정"}
                </span>
              </div>
              <p className={styles.milestoneVersion}>{version.version}</p>
              <p className={styles.milestoneDate}>
                {version.targetDate ?? "목표일 미정"}
              </p>
              {version.goal && (
                <p className={styles.milestoneGoal}>{version.goal}</p>
              )}
              <p className={styles.milestoneCount}>
                {completed} / {features.length} 완료
              </p>
              <ul>
                {features.map((feature) => (
                  <li key={feature.id}>
                    <span
                      className={
                        feature.status === "completed"
                          ? styles.featureCheck
                          : styles.featureCircle
                      }
                    >
                      {feature.status === "completed" ? "✓" : ""}
                    </span>
                    <span>{feature.name}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

export default MilestoneTimeline;
