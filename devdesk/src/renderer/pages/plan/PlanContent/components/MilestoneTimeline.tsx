import { MoreButton } from "../../../../shared/components/button/MoreButton/MoreButton";
import { AddRowButton } from "../../../../shared/components/button/AddRowButton/AddRowButton";
import type { PlanItem, PlanVersion } from "../../../../shared/types/plan";
import styles from "../PlanContent.module.css";
import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import {
  createPlanVersion,
  deletePlanVersions,
  updatePlanVersions,
} from "../../../../features/plans/planSlice";
import { SaveButton } from "../../../../shared/components/button/SaveButton/SaveButton";

type MilestoneDraft = Pick<
  PlanVersion,
  "name" | "version" | "goal" | "targetDate"
>;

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
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [drafts, setDrafts] = useState<Record<string, MilestoneDraft>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const startEditing = () => {
    setIsAdding(false);
    setError("");
    setDrafts(
      Object.fromEntries(
        versions.map((entry) => [
          entry.id,
          {
            name: entry.name,
            version: entry.version,
            goal: entry.goal,
            targetDate: entry.targetDate,
          },
        ]),
      ),
    );
    setMode("edit");
  };
  const updateDraft = (
    id: string,
    field: keyof MilestoneDraft,
    value: string,
  ) => {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
  };
  const saveAll = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const inputs = versions.map((entry) => ({
      ...entry,
      ...drafts[entry.id],
      projectId,
    }));
    if (
      inputs.some(
        (entry) =>
          !entry.name.trim() || !entry.version.trim() || !entry.goal.trim(),
      )
    ) {
      setError("모든 마일스톤의 이름, 버전, 목표를 입력하세요.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await dispatch(updatePlanVersions({ projectId, inputs })).unwrap();
      setMode("view");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "마일스톤을 수정하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };
  const removeSelected = async () => {
    if (selectedIds.length === 0) {
      setError("삭제할 마일스톤을 선택하세요.");
      return;
    }
    const linkedCount = items.filter((item) =>
      selectedIds.includes(item.versionId),
    ).length;
    if (
      !window.confirm(
        `선택한 마일스톤 ${selectedIds.length}개를 삭제할까요? 연결된 핵심 기능 ${linkedCount}개도 함께 삭제됩니다.`,
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      await dispatch(
        deletePlanVersions({ projectId, versionIds: selectedIds }),
      ).unwrap();
      setSelectedIds([]);
      setMode("view");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "마일스톤을 삭제하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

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
          sortOrder: Math.max(
            0,
            ...versions.map((entry) => entry.sortOrder + 1),
          ),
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
        {versions.length > 0 && (
          <MoreButton
            label="마일스톤 더보기"
            actions={[
              { label: "전체 수정", onClick: startEditing },
              {
                label: "선택 삭제",
                destructive: true,
                onClick: () => {
                  setIsAdding(false);
                  setError("");
                  setSelectedIds([]);
                  setMode("delete");
                },
              },
            ]}
          />
        )}
      </header>
      <div className={styles.milestoneColumns} aria-hidden="true">
        <span>마일스톤</span>
        <span>상태</span>
      </div>
      {versions.length > 0 && (
        <form onSubmit={saveAll}>
          {mode === "delete" && (
            <label className={styles.selectAllMilestones}>
              <input
                type="checkbox"
                checked={selectedIds.length === versions.length}
                onChange={(event) =>
                  setSelectedIds(
                    event.target.checked
                      ? versions.map((entry) => entry.id)
                      : [],
                  )
                }
              />
              전체 선택
            </label>
          )}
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
              const isActive = features.some(
                (item) => item.status !== "planned",
              );
              return (
                <li key={version.id} className={styles.timelineItem}>
                  {mode === "delete" && (
                    <label className={styles.milestoneCheck}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(version.id)}
                        onChange={(event) =>
                          setSelectedIds((current) =>
                            event.target.checked
                              ? [...current, version.id]
                              : current.filter((id) => id !== version.id),
                          )
                        }
                        aria-label={`${version.name} 삭제 선택`}
                      />
                    </label>
                  )}
                  <span
                    className={`${styles.timelineDot} ${isActive ? styles.activeDot : ""}`}
                  />
                  {mode === "edit" ? (
                    <div className={styles.milestoneEditFields}>
                      <label>
                        마일스톤 이름
                        <input
                          required
                          value={drafts[version.id]?.name ?? version.name}
                          onChange={(event) =>
                            updateDraft(version.id, "name", event.target.value)
                          }
                        />
                      </label>
                      <label>
                        목표 버전
                        <input
                          required
                          value={drafts[version.id]?.version ?? version.version}
                          onChange={(event) =>
                            updateDraft(
                              version.id,
                              "version",
                              event.target.value,
                            )
                          }
                        />
                      </label>
                      <label>
                        목표 완료일
                        <input
                          type="date"
                          value={drafts[version.id]?.targetDate ?? ""}
                          onChange={(event) =>
                            updateDraft(
                              version.id,
                              "targetDate",
                              event.target.value,
                            )
                          }
                        />
                      </label>
                      <label>
                        마일스톤 목표
                        <textarea
                          required
                          value={drafts[version.id]?.goal ?? version.goal}
                          onChange={(event) =>
                            updateDraft(version.id, "goal", event.target.value)
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <div className={styles.milestoneTitle}>
                        <h3>{version.name}</h3>
                        <span
                          className={`${styles.statusBadge} ${isComplete ? styles.completed : isActive ? styles.in_progress : styles.planned}`}
                        >
                          {isComplete ? "완료" : isActive ? "진행 중" : "예정"}
                        </span>
                      </div>
                      <p className={styles.milestoneVersion}>
                        {version.version}
                      </p>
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
                    </>
                  )}
                </li>
              );
            })}
          </ol>
          {mode === "edit" && (
            <div className={styles.formActions}>
              <button
                type="button"
                onClick={() => {
                  setMode("view");
                  setError("");
                }}
              >
                취소
              </button>
              <SaveButton saving={saving} />
            </div>
          )}
          {mode === "delete" && (
            <div className={styles.formActions}>
              <button
                type="button"
                onClick={() => {
                  setMode("view");
                  setSelectedIds([]);
                  setError("");
                }}
              >
                취소
              </button>
              <button
                type="button"
                className={styles.deleteAction}
                disabled={saving}
                onClick={() => void removeSelected()}
              >
                선택 삭제
              </button>
            </div>
          )}
          {mode !== "view" && error && (
            <p className={styles.formError} role="alert">
              {error}
            </p>
          )}
        </form>
      )}
      {isAdding && mode === "view" && (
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
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
      {!isAdding && mode === "view" && (
        <AddRowButton label="마일스톤 추가" onClick={() => setIsAdding(true)} />
      )}
    </aside>
  );
}

export default MilestoneTimeline;
