type MilestoneProps = {
  id: string;
  number: number;
  version: string;
  onVersionChange: (value: string) => void;
  onDelete: () => void;
};

function Milestone({
  id,
  number,
  version,
  onDelete,
  onVersionChange,
}: MilestoneProps) {
  return (
    <fieldset className={styles.milestone}>
      <legend className={styles.legend}>마일스톤 {number}</legend>

      <div className={styles.fieldGrid}>
        <div className={styles.field}>
          <label htmlFor={`milestone-name-${id}`}>마일스톤 이름 *</label>
          <input
            id={`milestone-name-${id}`}
            name={`milestoneName${id}`}
            type="text"
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={`milestone-version-${id}`}>목표 버전 *</label>
          <input
            id={`milestone-version-${id}`}
            name={`milestoneVersion${id}`}
            type="text"
            value={version}
            onChange={(event) => onVersionChange(event.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label htmlFor={`milestone-date-${id}`}>목표 완료일 *</label>
          <input
            id={`milestone-date-${id}`}
            name={`milestoneDate${id}`}
            type="date"
            required
          />
        </div>
      </div>

      <div className={styles.goalField}>
        <label htmlFor={`milestone-goal-${id}`}>마일스톤 목표 *</label>
        <textarea
          id={`milestone-goal-${id}`}
          name={`milestoneGoal${id}`}
          maxLength={500}
          required
        />
        <span>최대 500자</span>
      </div>

      <button
        className={styles.deleteButton}
        type="button"
        aria-label={`마일스톤 ${id} 삭제`}
        onClick={onDelete}
      >
        삭제
      </button>
    </fieldset>
  );
}

export default Milestone;
import styles from "./Milestone.module.css";
