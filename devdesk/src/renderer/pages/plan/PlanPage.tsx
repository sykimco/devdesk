import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import type { PlanSnapshot } from "../../shared/types/plan";
import { fetchPlan } from "../../features/plans/planSlice";
import PlanContent from "./PlanContent/PlanContent";
import styles from "./PlanPage.module.css";
import { LoadingState } from "../../shared/components/Spinner/Spinner";

type PlanPageProps = {
  projectId: string;
};

const emptyPlan: PlanSnapshot = { versions: [], items: [] };

function PlanPage({ projectId }: PlanPageProps) {
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector(
    (state: RootState) => state.plans.byProject[projectId],
  );

  useEffect(() => {
    void dispatch(fetchPlan(projectId));
  }, [dispatch, projectId]);

  if (
    !plan ||
    (plan.status === "loading" && !plan.data) ||
    plan.status === "idle"
  ) {
    return <LoadingState message="계획을 불러오는 중이에요" />;
  }

  if (plan.status === "failed" && !plan.data) {
    return (
      <p className={styles.message} role="alert">
        계획을 불러오지 못했습니다.
      </p>
    );
  }

  return (
    <>
      {plan.status === "failed" && (
        <p className={styles.message} role="alert">
          계획을 새로 불러오지 못했습니다.
        </p>
      )}
      <PlanContent projectId={projectId} plan={plan.data ?? emptyPlan} />
    </>
  );
}
export default PlanPage;
