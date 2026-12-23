import styles from "./DragHandle.module.css";

type DragHandleProps = {
  /** 무엇을 옮기는지 읽어줄 이름. 예: "Poison 지속 데미지" */
  label: string;
  disabled?: boolean;
};

/**
 * 끌어서 순서를 바꾸는 손잡이.
 * 실제 드래그 이벤트는 이 손잡이를 감싼 행에 useDragSort 로 붙인다.
 * 손잡이는 모양과 접근성 이름만 책임진다.
 */
export function DragHandle({ label, disabled = false }: DragHandleProps) {
  return (
    <span
      className={disabled ? styles.handleDisabled : styles.handle}
      aria-label={`${label} 순서 변경 손잡이`}
      role="img"
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M4 8h16M4 16h16" />
      </svg>
    </span>
  );
}

export default DragHandle;
