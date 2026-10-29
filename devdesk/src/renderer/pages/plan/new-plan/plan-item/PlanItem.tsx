import { useState } from "react";
import LinkedTodosModal from "./LinkedTodosModal";
import styles from "./PlanItem.module.css";

type PlanItemProps = {
  id: string;
  number: number;
  milestones: { id: string; version: string }[];
  onDelete: () => void;
};

function PlanItem({ id, number, onDelete, milestones }: PlanItemProps) {
  const [featureName, setFeatureName] = useState("");
  const [isTodoModalOpen, setTodoModalOpen] = useState(false);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState("");

  return (
    <>
      <fieldset className={styles.itemRow}>
        <legend className={styles.srOnly}>핵심 기능 {number}</legend>
        <span className={styles.itemNumber}>{number}</span>

        <div className={styles.field}>
          <label htmlFor={`feature-name-${id}`}>기능 이름 *</label>
          <input
            id={`feature-name-${id}`}
            name={`featureName${id}`}
            type="text"
            value={featureName}
            onChange={(event) => setFeatureName(event.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={`feature-description-${id}`}>설명 *</label>
          <input
            id={`feature-description-${id}`}
            name={`featureDescription${id}`}
            type="text"
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={`feature-milestone-${id}`}>마일스톤 버전 *</label>
          <select
            id={`feature-milestone-${id}`}
            name={`featureMilestone${id}`}
            value={selectedMilestoneId}
            onChange={(event) => setSelectedMilestoneId(event.target.value)}
            required
          >
            <option value="" disabled>
              마일스톤 선택
            </option>
            {milestones
              .filter((milestone) => milestone.version.trim())
              .map((milestone) => (
                <option key={milestone.id} value={milestone.id}>
                  {milestone.version}
                </option>
              ))}
          </select>
        </div>

        <div className={styles.field}>
          <span>연결 TODO ⓘ</span>
          <button
            type="button"
            className={styles.linkedTodosButton}
            onClick={() => setTodoModalOpen(true)}
          >
            ☷ 예시 {number === 1 ? 0 : number === 2 ? 3 : 5}개
          </button>
        </div>
        <button
          type="button"
          className={styles.deleteButton}
          aria-label={`핵심 기능 ${id} 삭제`}
          onClick={onDelete}
        >
          삭제
        </button>
      </fieldset>

      {isTodoModalOpen && (
        <LinkedTodosModal
          featureName={featureName.trim() || `핵심 기능 ${number}`}
          milestoneName={
            milestones.find((milestone) => milestone.id === selectedMilestoneId)
              ?.version ?? "미선택"
          }
          onClose={() => setTodoModalOpen(false)}
        />
      )}
    </>
  );
}

export default PlanItem;
