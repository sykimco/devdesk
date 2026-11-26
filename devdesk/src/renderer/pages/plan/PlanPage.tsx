import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../app/store";
import type { PlanSnapshot } from "../../shared/types/plan";
import { fetchPlan } from "../../features/plans/planSlice";
import PlanContent from "./PlanContent/PlanContent";
import styles from "./PlanPage.module.css";

type PlanPageProps = {
  projectId: string;
};

const emptyPlan: PlanSnapshot = { versions: [], items: [] };

function PlanPage({ projectId }: PlanPageProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector(
    (state: RootState) => state.plans.byProject[projectId],
  );

  useEffect(() => {
    void dispatch(fetchPlan(projectId));
  }, [dispatch, projectId]);

  if (!plan || plan.status === "idle" || plan.status === "loading") {
    return <p className={styles.message}>계획을 불러오는 중...</p>;
  }

  if (plan.status === "failed") {
    return (
      <p className={styles.message} role="alert">
        계획을 불러오지 못했습니다.
      </p>
    );
  }

  return <PlanContent plan={plan.data ?? emptyPlan} />;

}
export default PlanPage;
