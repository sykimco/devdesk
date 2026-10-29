import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import type { AppDispatch } from "../../../app/store";
import type { CreatePlanInput } from "../../../shared/types/plan";
import { createPlan } from "../../../features/plans/planSlice";
import Milestone from "./milestone/Milestone";
import PlanItem from "./plan-item/PlanItem";
import styles from "./NewPlanPage.module.css";
import PlanFormHeader from "./PlanFormHeader";

type MilestoneDraft = {
  id: string;
  version: string;
};

function NewPlanPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [milestones, setMilestones] = useState<MilestoneDraft[]>([
    { id: crypto.randomUUID(), version: "" },
  ]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!projectId) {
      setSubmitError("프로젝트를 찾을 수 없습니다.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    function field(name: string) {
      return String(formData.get(name) ?? "").trim();
    }

    const input: CreatePlanInput = {
      projectId,
      milestones: milestones.map((milestone, index) => ({
        clientId: milestone.id,
        name: field(`milestoneName${milestone.id}`),
        version: field(`milestoneVersion${milestone.id}`),
        goal: field(`milestoneGoal${milestone.id}`),
        targetDate: field(`milestoneDate${milestone.id}`) || null,
        sortOrder: index,
      })),
      items: planItem.map((itemId, index) => ({
        name: field(`featureName${itemId}`),
        description: field(`featureDescription${itemId}`),
        milestoneClientId: field(`featureMilestone${itemId}`),
        sortOrder: index,
      })),
    };

    setSubmitting(true);
    setSubmitError("");

    try {
      await dispatch(createPlan(input)).unwrap();
      navigate(`/projects/${projectId}?tab=plan`, { replace: true });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "계획을 저장하지 못했습니다.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function updateVersion(id: string, version: string) {
    setMilestones((prev) =>
      prev.map((item) => (item.id === id ? { ...item, version } : item)),
    );
  }

  const [planItem, setPlanItem] = useState<string[]>([crypto.randomUUID()]);

  function addMilestone() {
    setMilestones((prev) => [
      ...prev,
      { id: crypto.randomUUID(), version: "" },
    ]);
  }

  function deleteMilestone(id: string) {
    setMilestones((prev) => prev.filter((item) => item.id !== id));
  }

  function addPlanItem() {
    setPlanItem((prev) => [...prev, crypto.randomUUID()]);
  }

  function deletePlanItem(id: string) {
    setPlanItem((prev) => prev.filter((itemId) => itemId !== id));
  }

  return (
    <main className={styles.page}>
      <PlanFormHeader projectId={projectId} />
      <header className={styles.pageHeader}>
        <button
          type="button"
          className={styles.backLink}
          onClick={() => navigate(`/projects/${projectId}?tab=plan`)}
        >
          ← Plan으로 돌아가기
        </button>
        <h1>새 마일스톤 계획 작성</h1>
        <p>
          먼저 마일스톤을 생성하고, 그 아래에 포함할 핵심 기능을 정의하세요.
          세부 작업(TODO)은 이후 TODO 탭에서 추가합니다.
        </p>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        <section
          className={styles.formSection}
          aria-labelledby="milestone-settings-title"
        >
          <header className={styles.sectionHeader}>
            <span className={styles.sectionIcon}>⚑</span>
            <h2 id="milestone-settings-title">마일스톤 설정</h2>
            <p>
              여러 개의 마일스톤을 생성할 수 있습니다. 각 마일스톤에 목표와
              버전을 정의하세요.
            </p>
          </header>

          {milestones.map((milestone, index) => (
            <Milestone
              key={milestone.id}
              id={milestone.id}
              number={index + 1}
              version={milestone.version}
              onVersionChange={(value) => updateVersion(milestone.id, value)}
              onDelete={() => deleteMilestone(milestone.id)}
            />
          ))}

          <button
            className={styles.addButton}
            type="button"
            onClick={addMilestone}
          >
            + 마일스톤 추가
          </button>
        </section>

        <section
          className={styles.formSection}
          aria-labelledby="feature-plan-title"
        >
          <header className={styles.sectionHeader}>
            <span className={styles.sectionIcon}>⬡</span>
            <h2 id="feature-plan-title">핵심 기능 계획</h2>
            <p>
              각 핵심 기능이 어떤 마일스톤에 포함되는지 선택하세요. 세부 작업
              (TODO)은 이후 TODO 탭에서 추가합니다.
            </p>
            <p className={styles.helperNote}>
              TODO 연결은 미리보기이며, 완료 상태는 Plan에서 별도로 관리합니다.
            </p>
          </header>

          {planItem.map((id, index) => (
            <PlanItem
              key={id}
              id={id}
              number={index + 1}
              milestones={milestones}
              onDelete={() => deletePlanItem(id)}
            />
          ))}

          <button
            className={styles.addButton}
            type="button"
            onClick={addPlanItem}
          >
            + 핵심 기능 추가
          </button>
        </section>

        <footer className={styles.formFooter}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => navigate(`/projects/${projectId}?tab=plan`)}
          >
            취소
          </button>
          {submitError && <p role="alert">{submitError}</p>}
          <button
            type="submit"
            className={styles.saveButton}
            disabled={submitting}
          >
            {submitting ? "저장 중..." : "계획 저장"}
          </button>
        </footer>
      </form>
    </main>
  );
}

export default NewPlanPage;
