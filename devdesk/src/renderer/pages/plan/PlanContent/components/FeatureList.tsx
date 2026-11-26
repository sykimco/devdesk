import type { PlanItem, PlanVersion, PlanStatus } from "../../../../shared/types/plan";
import { MoreButton } from "../../../../shared/components/MoreButton";
import { AddRowButton } from "../../../../shared/components/AddRowButton";
import styles from "../PlanContent.module.css";
import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../app/store";
import { createPlanItem } from "../../../../features/plans/planSlice";

type FeatureListProps = {
  projectId: string;
  items: PlanItem[];
  versions: PlanVersion[];
  selectedVersionId: string;
  onSelectVersion: (id: string) => void;
};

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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<PlanStatus>("planned");
  const [versionId, setVersionId] = useState("");
  const selectedVersion = versions.some((version) => version.id === versionId)
    ? versionId
    : selectedVersionId !== "all" &&
        versions.some((version) => version.id === selectedVersionId)
      ? selectedVersionId
      : (versions[0]?.id ?? "");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
  const visibleItems =
    selectedVersionId === "all"
      ? items
      : items.filter((item) => item.versionId === selectedVersionId);

  return (
    <section className={styles.panel} aria-labelledby="feature-plan-title">
      <header className={styles.featureHeading}>
        <div>
          <h2 className={styles.sectionTitle} id="feature-plan-title">
            핵심 기능 계획 <span title="등록된 핵심 기능">ⓘ</span>
          </h2>
          <p>버전별 주요 개발 계획입니다.</p>
        </div>
        <select
          aria-label="버전 필터"
          value={selectedVersionId}
          onChange={(event) => onSelectVersion(event.target.value)}
        >
          <option value="all">전체 버전</option>
          {versions.map((version) => (
            <option key={version.id} value={version.id}>
              {version.version} {version.name}
            </option>
          ))}
        </select>
      </header>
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
              <th aria-label="기타" />
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item, index) => {
              const version = versions.find(
                (entry) => entry.id === item.versionId,
              );
              const progress = statusProgress[item.status];
              return (
                <tr key={item.id}>
                  <td>
                    <span className={styles.indexBadge}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </td>
                  <td>
                    <strong>{item.name}</strong>
                    <p>{item.description}</p>
                  </td>
                  <td>
                    <span
                      className={`${styles.statusBadge} ${styles[item.status]}`}
                    >
                      {statusLabels[item.status]}
                    </span>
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
                    <span className={styles.versionBadge}>
                      {version?.version ?? "—"}
                    </span>
                  </td>
                  <td>
                    <MoreButton label={`${item.name} 더보기`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {items.length > 0 && visibleItems.length === 0 && (
        <p className={styles.noFeatures}>
          이 버전에 등록된 핵심 기능이 없습니다.
        </p>
      )}
      {isAdding && (
        <form
          id="new-feature-form"
          className={styles.inlineForm}
          onSubmit={handleSubmit}
        >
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
            <button type="submit" disabled={saving || versions.length === 0}>
              {saving ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      )}
      {!isAdding && (
        <AddRowButton
          label="핵심 기능 추가"
          onClick={() => setIsAdding(true)}
        />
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
