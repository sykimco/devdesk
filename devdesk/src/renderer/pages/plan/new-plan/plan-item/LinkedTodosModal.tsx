import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "./LinkedTodosModal.module.css";

type LinkedTodosModalProps = {
  featureName: string;
  milestoneName: string;
  onClose: () => void;
};

const exampleTodos = [
  {
    name: "할 일 생성 UI 구현",
    status: "완료",
    due: "2024. 10. 16.",
    description: "TODO 생성 모달 UI 및 유효성 검사",
  },
  {
    name: "상태 변경 로직 연결",
    status: "진행 중",
    due: "2024. 10. 20.",
    description: "진행/완료 상태 변경 및 데이터 동기화",
  },
  {
    name: "필터링 기능 추가",
    status: "예정",
    due: "2024. 10. 25.",
    description: "상태별, 우선순위별 필터링 구현",
  },
  {
    name: "마감일 입력 지원",
    status: "예정",
    due: "2024. 10. 28.",
    description: "캘린더 컴포넌트로 마감일 설정",
  },
  {
    name: "목록 정렬 구현",
    status: "예정",
    due: "2024. 10. 30.",
    description: "생성일, 마감일, 우선순위 기준 정렬",
  },
  {
    name: "삭제 및 복구 기능",
    status: "예정",
    due: "미정",
    description: "TODO 삭제 및 휴지통 처리 로직",
  },
] as const;

function LinkedTodosModal({
  featureName,
  milestoneName,
  onClose,
}: LinkedTodosModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div
      className={styles.overlay}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="linked-todos-title"
      >
        <header className={styles.header}>
          <span className={styles.linkIcon}>♧</span>
          <div>
            <h2 id="linked-todos-title">
              연결된 TODO <small>미리보기</small>
            </h2>
            <p>핵심 기능에 연결된 세부 작업을 확인하고 관리합니다.</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className={styles.closeButton}
          >
            ×
          </button>
        </header>
        <div className={styles.summary}>
          <div>
            ☷　핵심 기능: <strong>{featureName}</strong>
          </div>
          <div>
            ⚑　마일스톤: <strong>{milestoneName}</strong>
          </div>
        </div>
        <div className={styles.listHeading}>
          <h3>
            연결된 TODO <span>예시 {exampleTodos.length}개</span>
          </h3>
          <div>
            <button
              type="button"
              disabled
              title="TODO 연동 후 사용할 수 있습니다."
            >
              ⌕　기존 TODO 연결
            </button>
            <button
              type="button"
              disabled
              title="TODO 연동 후 사용할 수 있습니다."
            >
              ＋ 새 TODO 추가
            </button>
          </div>
        </div>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th aria-label="완료" />
                <th>TODO 이름</th>
                <th>상태</th>
                <th>마감일</th>
                <th>작업 내용</th>
                <th aria-label="연결 해제" />
              </tr>
            </thead>
            <tbody>
              {exampleTodos.map((todo) => (
                <tr key={todo.name}>
                  <td>
                    <input
                      type="checkbox"
                      checked={todo.status === "완료"}
                      readOnly
                      aria-label={`${todo.name} 완료`}
                    />
                  </td>
                  <td>
                    <strong>{todo.name}</strong>
                  </td>
                  <td>
                    <span
                      className={`${styles.status} ${todo.status === "완료" ? styles.done : todo.status === "진행 중" ? styles.active : styles.planned}`}
                    >
                      {todo.status}
                    </span>
                  </td>
                  <td>{todo.due}</td>
                  <td>{todo.description}</td>
                  <td>
                    <span className={styles.unlink}>♧</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className={styles.footer}>
          <p>
            ⓘ　표시된 TODO는 디자인 미리보기입니다. TODO 연동 후 실제 데이터를
            관리할 수 있습니다.
          </p>
          <button type="button" onClick={onClose}>
            닫기
          </button>
          <button type="button" disabled>
            저장
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export default LinkedTodosModal;
