import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../app/store";
import { fetchPlan } from "../../features/plans/planSlice";
import PlanContent from "./PlanContent/PlanContent";
import styles from "./PlanPage.module.css";

type PlanPageProps = {
  projectId: string;
};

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

  if (
    !plan.data ||
    (plan.data.versions.length === 0 && plan.data.items.length === 0)
  ) {
    return (
      <section className={styles.emptyState} aria-labelledby="empty-plan-title">
        <div className={styles.emptyIcon} aria-hidden="true">
          ▤
        </div>
        <h2 id="empty-plan-title">아직 개발 계획이 없습니다</h2>
        <p>
          프로젝트의 핵심 기능과 마일스톤을 정리해 보세요.
          <br />
          계획을 세우면 진행 상황을 한눈에 관리할 수 있습니다.
        </p>
        <button
          type="button"
          className={styles.createButton}
          onClick={() => navigate(`/projects/${projectId}/plan/new`)}
        >
          ＋ 계획 세우기
        </button>
        <div className={styles.suggestions}>
          <p>이런 내용을 계획해 보세요</p>
          <ul>
            <li>
              ▤ <span>버전별 개발 범위 설정 (예: v1.0 MVP)</span>
            </li>
            <li>
              ▤ <span>핵심 기능 목록 정리</span>
            </li>
            <li>
              ▤ <span>목표 일정 및 마일스톤 설정</span>
            </li>
            <li>
              ▤ <span>각 기능의 완료 조건 정의</span>
            </li>
          </ul>
        </div>
      </section>
    );
  }

  return <PlanContent plan={plan.data} />;
}

export default PlanPage;
