import styles from "./AddRowButton.module.css";

type AddRowButtonProps = {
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
      <span aria-hidden="true">＋</span> {label}
    </button>
  );
}
