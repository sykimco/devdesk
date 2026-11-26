import { useState } from "react";
import type { PlanSnapshot } from "../../../shared/types/plan";
import PlanProgress from "./components/PlanProgress";
import FeatureList from "./components/FeatureList";
import MilestoneTimeline from "./components/MilestoneTimeline";
import styles from "./PlanContent.module.css";

type PlanContentProps = {
  plan: PlanSnapshot;
  projectId: string;
};

function PlanContent({ plan, projectId }: PlanContentProps) {
  const [selectedVersionId, setSelectedVersionId] = useState("all");
  const activeVersionId = plan.versions.some(
    (version) => version.id === selectedVersionId,
  )
    ? selectedVersionId
    : "all";

  return (
    <main className={styles.page}>
      <div className={styles.mainColumn}>
        <PlanProgress items={plan.items} />
        <FeatureList
          projectId={projectId}
          items={plan.items}
          versions={plan.versions}
          selectedVersionId={activeVersionId}
          onSelectVersion={setSelectedVersionId}
        />
      </div>
      <MilestoneTimeline
        projectId={projectId}
        versions={plan.versions}
        items={plan.items}
      />
    </main>
  );
}

export default PlanContent;
