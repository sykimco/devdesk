import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import {
  createPlanItem,
  deletePlanItems,
  updatePlanItems,
} from "../../../../features/plans/planSlice";
import { AddRowButton } from "../../../../shared/components/button/AddRowButton/AddRowButton";
import { MoreButton } from "../../../../shared/components/button/MoreButton/MoreButton";
import { SaveButton } from "../../../../shared/components/button/SaveButton/SaveButton";
import type {
  PlanItem,
  PlanStatus,
  PlanVersion,
} from "../../../../shared/types/plan";
import styles from "../PlanContent.module.css";

type FeatureListProps = {
  projectId: string;
  items: PlanItem[];
  versions: PlanVersion[];
  selectedVersionId: string;
  onSelectVersion: (id: string) => void;
};

type FeatureDraft = Pick<
  PlanItem,
  "name" | "description" | "status" | "versionId"
>;
const statusLabels = {
  planned: "예정",
  in_progress: "진행 중",
  completed: "완료",
} as const;
const statusProgress = { planned: 0, in_progress: 50, completed: 100 } as const;

function FeatureList({
  projectId,
  items,
  versions,
  selectedVersionId,
  onSelectVersion,
}: FeatureListProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [isAdding, setIsAdding] = useState(false);
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [drafts, setDrafts] = useState<Record<string, FeatureDraft>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<PlanStatus>("planned");
  const [versionId, setVersionId] = useState("");

  const visibleItems =
    selectedVersionId === "all"
      ? items
      : items.filter((item) => item.versionId === selectedVersionId);
  const selectedVersion = versions.some((version) => version.id === versionId)
    ? versionId
    : selectedVersionId !== "all" &&
        versions.some((version) => version.id === selectedVersionId)
      ? selectedVersionId
      : (versions[0]?.id ?? "");

  const startEdit = () => {
    setIsAdding(false);
    setError("");
    onSelectVersion("all");
    setDrafts(
      Object.fromEntries(
        items.map((item) => [
          item.id,
          {
            name: item.name,
            description: item.description,
            status: item.status,
            versionId: item.versionId,
          },
        ]),
      ),
    );
    setMode("edit");
  };

  const startDelete = () => {
    setIsAdding(false);
    setError("");
    setSelectedIds([]);
    onSelectVersion("all");
    setMode("delete");
  };

  const updateDraft = (
    id: string,
    field: keyof FeatureDraft,
    value: string,
  ) => {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [field]: value },
    }));
  };

  const saveAll = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const inputs = items.map((item) => ({
      ...item,
      ...drafts[item.id],
      projectId,
    }));
    if (
      inputs.some(
        (item) =>
          !item.name.trim() ||
          !versions.some((version) => version.id === item.versionId),
      )
    ) {
      setError("모든 핵심 기능의 이름과 마일스톤을 확인하세요.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await dispatch(updatePlanItems({ projectId, inputs })).unwrap();
      setMode("view");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "핵심 기능을 수정하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  const removeSelected = async () => {
    if (selectedIds.length === 0) {
      setError("삭제할 핵심 기능을 선택하세요.");
      return;
    }
    if (
      !window.confirm(`선택한 핵심 기능 ${selectedIds.length}개를 삭제할까요?`)
    )
      return;
    setSaving(true);
    setError("");
    try {
      await dispatch(
        deletePlanItems({ projectId, itemIds: selectedIds }),
      ).unwrap();
      setSelectedIds([]);
      setMode("view");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "핵심 기능을 삭제하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  const addItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !selectedVersion) {
      setError("기능 이름과 마일스톤을 입력하세요.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await dispatch(
        createPlanItem({
          projectId,
          versionId: selectedVersion,
          name: name.trim(),
          description: description.trim(),
          status,
          priority: "medium",
          targetDate: null,
          acceptanceCriteria: "",
          sortOrder: Math.max(0, ...items.map((item) => item.sortOrder + 1)),
        }),
      ).unwrap();
      setName("");
      setDescription("");
      setStatus("planned");
      setVersionId("");
      setIsAdding(false);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "핵심 기능을 저장하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.panel} aria-labelledby="feature-plan-title">
      <header className={styles.featureHeading}>
        <div>
          <h2 className={styles.sectionTitle} id="feature-plan-title">
            핵심 기능 계획 <span title="등록된 핵심 기능">ⓘ</span>
          </h2>
          <p>버전별 주요 개발 계획입니다.</p>
        </div>
        <div className={styles.featureHeadingActions}>
          <select
            aria-label="버전 필터"
            value={selectedVersionId}
            disabled={mode !== "view"}
            onChange={(event) => onSelectVersion(event.target.value)}
          >
            <option value="all">전체 버전</option>
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.version} {version.name}
              </option>
            ))}
          </select>
          {items.length > 0 && (
            <MoreButton
              label="핵심 기능 계획 더보기"
              actions={[
                { label: "전체 수정", onClick: startEdit },
                { label: "선택 삭제", destructive: true, onClick: startDelete },
              ]}
            />
          )}
        </div>
      </header>
      <form onSubmit={saveAll}>
        {mode === "delete" && (
          <label className={styles.selectAllMilestones}>
            <input
              type="checkbox"
              checked={selectedIds.length === items.length}
              onChange={(event) =>
                setSelectedIds(
                  event.target.checked ? items.map((item) => item.id) : [],
                )
              }
            />
            전체 선택
          </label>
        )}
        <div className={styles.tableScroll}>
          <table className={styles.featureTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>기능</th>
                <th>상태</th>
                <th>진행률</th>
                <th>연결된 TODO</th>
                <th>버전</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => {
                const draft = drafts[item.id];
                const currentStatus =
                  mode === "edit"
                    ? (draft?.status ?? item.status)
                    : item.status;
                const version = versions.find(
                  (entry) => entry.id === item.versionId,
                );
                const progress = statusProgress[currentStatus];
                return (
                  <tr key={item.id}>
                    <td>
                      {mode === "delete" && (
                        <input
                          type="checkbox"
                          aria-label={`${item.name} 삭제 선택`}
                          checked={selectedIds.includes(item.id)}
                          onChange={(event) =>
                            setSelectedIds((current) =>
                              event.target.checked
                                ? [...current, item.id]
                                : current.filter((id) => id !== item.id),
                            )
                          }
                        />
                      )}
                      <span className={styles.indexBadge}>
                        {String(item.sortOrder + 1).padStart(2, "0")}
                      </span>
                    </td>
                    <td>
                      {mode === "edit" ? (
                        <div className={styles.featureEditFields}>
                          <input
                            required
                            aria-label={`${item.name} 기능 이름`}
                            value={draft?.name ?? item.name}
                            onChange={(event) =>
                              updateDraft(item.id, "name", event.target.value)
                            }
                          />
                          <input
                            aria-label={`${item.name} 설명`}
                            value={draft?.description ?? item.description}
                            onChange={(event) =>
                              updateDraft(
                                item.id,
                                "description",
                                event.target.value,
                              )
                            }
                          />
                        </div>
                      ) : (
                        <>
                          <strong>{item.name}</strong>
                          <p>{item.description}</p>
                        </>
                      )}
                    </td>
                    <td>
                      {mode === "edit" ? (
                        <select
                          className={styles.featureEditSelect}
                          aria-label={`${item.name} 상태`}
                          value={currentStatus}
                          onChange={(event) =>
                            updateDraft(item.id, "status", event.target.value)
                          }
                        >
                          <option value="planned">예정</option>
                          <option value="in_progress">진행 중</option>
                          <option value="completed">완료</option>
                        </select>
                      ) : (
                        <span
                          className={`${styles.statusBadge} ${styles[item.status]}`}
                        >
                          {statusLabels[item.status]}
                        </span>
                      )}
                    </td>
                    <td>
                      <div className={styles.rowProgress}>
                        <span>
                          <i style={{ width: `${progress}%` }} />
                        </span>
                        <small>{progress}%</small>
                      </div>
                    </td>
                    <td className={styles.pendingData}>연동 예정</td>
                    <td>
                      {mode === "edit" ? (
                        <select
                          className={styles.featureEditSelect}
                          aria-label={`${item.name} 마일스톤`}
                          value={draft?.versionId ?? item.versionId}
                          onChange={(event) =>
                            updateDraft(
                              item.id,
                              "versionId",
                              event.target.value,
                            )
                          }
                        >
                          {versions.map((entry) => (
                            <option key={entry.id} value={entry.id}>
                              {entry.version} {entry.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={styles.versionBadge}>
                          {version?.version ?? "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
      </form>
      {items.length > 0 && visibleItems.length === 0 && mode === "view" && (
        <p className={styles.noFeatures}>
          이 버전에 등록된 핵심 기능이 없습니다.
        </p>
      )}
      {isAdding && mode === "view" && (
        <form className={styles.inlineForm} onSubmit={addItem}>
          <h3 className={styles.formTitle}>핵심 기능 추가</h3>
          <label>
            기능 이름
            <input
              required
              maxLength={200}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            설명
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <label>
            상태
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as PlanStatus)}
            >
              <option value="planned">예정</option>
              <option value="in_progress">진행 중</option>
              <option value="completed">완료</option>
            </select>
          </label>
          <label>
            마일스톤
            <select
              required
              value={selectedVersion}
              onChange={(event) => setVersionId(event.target.value)}
            >
              {versions.map((version) => (
                <option key={version.id} value={version.id}>
                  {version.version} {version.name}
                </option>
              ))}
            </select>
          </label>
          <p className={styles.inlineHint}>
            진행률과 연결된 TODO는 추후 TODO 연동으로 표시됩니다.
          </p>
          {versions.length === 0 && (
            <p className={styles.formError}>먼저 마일스톤을 추가하세요.</p>
          )}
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
            <SaveButton saving={saving} disabled={versions.length === 0} />
          </div>
        </form>
      )}
      {!isAdding && mode === "view" && (
        <AddRowButton
          label="핵심 기능 추가"
          onClick={() => {
            setName("");
            setDescription("");
            setStatus("planned");
            setVersionId("");
            setError("");
            setIsAdding(true);
          }}
        />
      )}
      {!isAdding && error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {items.length > 0 && (
        <p className={styles.tableNote}>
          진행률은 현재 기능 상태의 표시값입니다. TODO 연동은 추후 제공됩니다.
        </p>
      )}
    </section>
  );
}

export default FeatureList;
