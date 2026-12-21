import { Icon } from "../../ui";
import styles from "./AddRowButton.module.css";

type AddRowButtonProps = {
  /** 버튼에 그대로 쓰이는 문구. 예: "TODO 추가" */
  label: string;
  onClick?: () => void;
};

export function AddRowButton({ label, onClick }: AddRowButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      disabled={!onClick}
    >
      <Icon name="plus" size={11} />
      {label}
    </button>
  );
}
