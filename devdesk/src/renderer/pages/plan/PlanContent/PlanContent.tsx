import { useState } from "react";
import type { PlanSnapshot } from "../../../shared/types/plan";
import PlanProgress from "./components/PlanProgress";
import FeatureList from "./components/FeatureList";
import MilestoneTimeline from "./components/MilestoneTimeline";
import styles from "./PlanContent.module.css";

type PlanContentProps = {
  plan: PlanSnapshot;
};

function PlanContent({ plan }: PlanContentProps) {
  const [selectedVersionId, setSelectedVersionId] = useState("all");

  return (
    <main className={styles.page}>
      <div className={styles.mainColumn}>
        <PlanProgress items={plan.items} />
        <FeatureList
          items={plan.items}
          versions={plan.versions}
          selectedVersionId={selectedVersionId}
          onSelectVersion={setSelectedVersionId}
        />
      </div>
      <MilestoneTimeline versions={plan.versions} items={plan.items} />
    </main>
  );
}

export default PlanContent;
