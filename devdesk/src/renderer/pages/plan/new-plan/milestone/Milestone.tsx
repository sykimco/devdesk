type MilestoneProps = {
    id: string;
    number: number;
    version: string;
    onVersionChange: (value: string) => void;
    onDelete: () => void;
};

function Milestone({id,number,version,onDelete,onVersionChange}:MilestoneProps) {
  return (
    <fieldset>
            <legend>마일스톤 {number}</legend>

            <label htmlFor={`milestone-name-${id}`}>마일스톤 이름 *</label>
            <input
              id={`milestone-name-${id}`}
              name={`milestoneName${id}`}
              type="text"
              required
            />

            <label htmlFor={`milestone-version-${id}`}>목표 버전 *</label>
            <input
              id={`milestone-version-${id}`}
              name={`milestoneVersion${id}`}
              type="text"
              value={version}
              onChange={(event) => onVersionChange(event.target.value)}
              required
            />

            <label htmlFor={`milestone-date-${id}`}>목표 완료일 *</label>
            <input
              id={`milestone-date-${id}`}
              name={`milestoneDate${id}`}
              type="date"
              required
            />

            <label htmlFor={`milestone-goal-${id}`}>마일스톤 목표 *</label>
            <textarea
              id={`milestone-goal-${id}`}
              name={`milestoneGoal${id}`}
              maxLength={500}
              required
            />

            <button 
                type="button" 
                aria-label={`마일스톤 ${id} 삭제`}
                onClick={onDelete}
                >
              삭제
            </button>
          </fieldset>
  )
}

export default Milestone
