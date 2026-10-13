import { useState } from 'react';
import LinkedTodosModal from './LinkedTodosModal';
import styles from './PlanItem.module.css';

type PlanItemProps = {
  id: string;
  number: number;
  onDelete: ()=>void;
}

function PlanItem({id,number,onDelete}:PlanItemProps) {
  const [featureName, setFeatureName] = useState('');
  const [isTodoModalOpen, setTodoModalOpen] = useState(false);

  return (
    <>
      <fieldset>
        <legend>핵심 기능 {number}</legend>

        <label htmlFor={`feature-name-${id}`}>기능 이름 *</label>
        <input
          id={`feature-name-${id}`}
          name={`featureName${id}`}
          type="text"
          value={featureName}
          onChange={(event) => setFeatureName(event.target.value)}
          required
          />

        <label htmlFor={`feature-description-${id}`}>설명 *</label>
        <input
          id={`feature-description-${id}`}
          name={`featureDescription${id}`}
          type="text"
          required
          />

        <label htmlFor={`feature-milestone-${id}`}>마일스톤 버전 *</label>
        <select
          id={`feature-milestone-${id}`}
          name={`featureMilestone${id}`}
          required
          >
        <option value="v1.0 MVP">v1.0 MVP</option>
        <option value="v1.1">v1.1</option>
        </select>

        <button type="button" className={styles.linkedTodosButton} onClick={() => setTodoModalOpen(true)}>
          연결 TODO: 0개
        </button>
        <button 
          type="button" 
          aria-label="핵심 기능 2 삭제"
          onClick={onDelete}
          >
          삭제
        </button>
      </fieldset>

      {isTodoModalOpen && (
        <LinkedTodosModal
          featureName={featureName.trim() || `핵심 기능 ${number}`}
          onClose={() => setTodoModalOpen(false)}
        />
      )}
    </>

  )
}

export default PlanItem
