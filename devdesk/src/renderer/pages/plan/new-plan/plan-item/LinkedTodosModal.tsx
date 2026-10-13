import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './LinkedTodosModal.module.css';

interface LinkedTodosModalProps {
  featureName: string;
  onClose: () => void;
}

function LinkedTodosModal({ featureName, onClose }: LinkedTodosModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className={styles.overlay} onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="linked-todos-title">
        <div className={styles.content}>
        <header className={styles.header}>
          <div>
            <h2 id="linked-todos-title" className={styles.title}>연결된 TODO</h2>
            <p className={styles.description}>핵심 기능에 연결된 세부 작업을 확인하고 관리합니다.</p>
          </div>
          <button ref={closeButtonRef} type="button" className={styles.closeButton} onClick={onClose} aria-label="닫기">
            ×
          </button>
        </header>

        <div className={styles.featureSummary}>
          <span>핵심 기능</span>
          <strong>{featureName}</strong>
        </div>

        <div className={styles.listHeader}>
          <h3>연결된 TODO <span className={styles.count}>0개</span></h3>
          <div className={styles.actions}>
            <button type="button" disabled title="TODO 기능 구현 후 사용할 수 있습니다.">기존 TODO 연결</button>
            <button type="button" disabled title="TODO 기능 구현 후 사용할 수 있습니다.">+ 새 TODO 추가</button>
          </div>
        </div>

        <div className={styles.todoList}>
          <div className={styles.tableHeader} aria-hidden="true">
            <span>TODO 이름</span>
            <span>상태</span>
            <span>마감일</span>
            <span>작업 내용</span>
          </div>
          <div className={styles.emptyState}>
            <p>아직 연결된 TODO가 없습니다.</p>
            <p>TODO 기능이 준비되면 이 프로젝트의 작업을 연결하거나 새로 추가할 수 있습니다.</p>
          </div>
        </div>

        <footer className={styles.footer}>
          <p>TODO 연결과 저장은 TODO 기능 구현 후 사용할 수 있습니다.</p>
          <button type="button" onClick={onClose}>닫기</button>
        </footer>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default LinkedTodosModal;
