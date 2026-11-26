import { MoreButton } from "../../../../shared/components/MoreButton";
import { AddRowButton } from "../../../../shared/components/AddRowButton";
import type { PlanItem, PlanVersion } from "../../../../shared/types/plan";
import styles from "../PlanContent.module.css";
import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import { createPlanVersion } from "../../../../features/plans/planSlice";

type MilestoneTimelineProps = {
  projectId: string;
  versions: PlanVersion[];
  items: PlanItem[];
};

function MilestoneTimeline({
  projectId,
  versions,
  items,
}: MilestoneTimelineProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [version, setVersion] = useState("");
  const [goal, setGoal] = useState("");
  const [targetDate, setTargetDate] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !version.trim() || !goal.trim()) {
      setError("마일스톤 이름, 버전, 목표를 입력하세요.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await dispatch(
        createPlanVersion({
          projectId,
          name: name.trim(),
          version: version.trim(),
          goal: goal.trim(),
          targetDate: targetDate || null,
        sortOrder: Math.max(0, ...versions.map((entry) => entry.sortOrder + 1)),
        }),
      ).unwrap();
      setName("");
      setVersion("");
      setGoal("");
      setTargetDate("");
      setIsAdding(false);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "마일스톤을 저장하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <aside
      className={`${styles.panel} ${styles.timelinePanel}`}
      aria-labelledby="milestones-title"
    >
      <header className={styles.timelineHeading}>
        <h2 className={styles.sectionTitle} id="milestones-title">
          마일스톤
        </h2>
        {versions.length > 0 && <MoreButton label="마일스톤 더보기" />}
      </header>
      <div className={styles.milestoneColumns} aria-hidden="true">
        <span>마일스톤</span>
        <span>상태</span>
      </div>
      {versions.length > 0 && (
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
      )}
      {isAdding && (
        <form className={styles.inlineForm} onSubmit={handleSubmit}>
          <label>
            마일스톤 이름
            <input
              required
              maxLength={200}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            목표 버전
            <input
              required
              value={version}
              onChange={(event) => setVersion(event.target.value)}
              placeholder="v1.0"
            />
          </label>
          <label>
            목표 완료일
            <input
              type="date"
              value={targetDate}
              onChange={(event) => setTargetDate(event.target.value)}
            />
          </label>
          <label>
            마일스톤 목표
            <textarea
              required
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
            />
          </label>
          {error && (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          )}
          <div className={styles.formActions}>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setError("");
              }}
            >
              취소
            </button>
            <button type="submit" disabled={saving}>
              {saving ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      )}
      {!isAdding && (
        <AddRowButton label="마일스톤 추가" onClick={() => setIsAdding(true)} />
      )}
    </aside>
  );
}

export default MilestoneTimeline;
