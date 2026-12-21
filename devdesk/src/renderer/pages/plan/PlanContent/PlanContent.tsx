import type { PlanSnapshot } from "../../../shared/types/plan";
import { EmptyState } from "../../../shared/components/ui";
import MilestoneGroup from "./components/MilestoneGroup";
import NewMilestoneButton from "./components/NewMilestoneButton";
import styles from "./PlanContent.module.css";

type PlanContentProps = {
  plan: PlanSnapshot;
  projectId: string;
};

function PlanContent({ plan, projectId }: PlanContentProps) {
  const completed = plan.items.filter(
    (item) => item.status === "completed",
  ).length;
  const inProgress = plan.items.filter(
    (item) => item.status === "in_progress",
  ).length;
  const percent =
    plan.items.length === 0
      ? 0
      : Math.round((completed / plan.items.length) * 100);

  const activeMilestones = plan.versions.filter((version) => {
    const items = plan.items.filter((item) => item.versionId === version.id);
    return (
      items.length > 0 && items.some((item) => item.status !== "completed")
    );
  }).length;

  const versions = [...plan.versions].sort(
    (left, right) => left.sortOrder - right.sortOrder,
  );

  return (
    <main className={styles.page}>
      <div className={styles.statRow}>
        <div>
          <p className={styles.statLabel}>Progress</p>
          <p className={styles.statValue}>
            {percent}
            <span className={styles.statUnit}>%</span>
          </p>
          <p className={styles.statSub}>
            {completed} / {plan.items.length} 완료
          </p>
        </div>
        <div>
          <p className={styles.statLabel}>In progress</p>
          <p className={styles.statValue}>{inProgress}</p>
          <p className={styles.statSub}>개 기능</p>
        </div>
        <div>
          <p className={styles.statLabel}>Milestones</p>
          <p className={styles.statValue}>{plan.versions.length}</p>
          <p className={styles.statSub}>{activeMilestones}개 진행 중</p>
        </div>
      </div>

      {versions.length === 0 ? (
        <EmptyState
          message="마일스톤이 없습니다."
          hint="아래에서 마일스톤을 추가하면 핵심 기능을 넣을 수 있습니다."
        />
      ) : (
        versions.map((version) => (
          <MilestoneGroup
            key={version.id}
            projectId={projectId}
            version={version}
            items={plan.items
              .filter((item) => item.versionId === version.id)
              .sort((left, right) => left.sortOrder - right.sortOrder)}
          />
        ))
      )}

      <div className={styles.addMilestoneRow}>
        <NewMilestoneButton
          projectId={projectId}
          nextSortOrder={plan.versions.length}
        />
      </div>
    </main>
  );
}

export default PlanContent;
