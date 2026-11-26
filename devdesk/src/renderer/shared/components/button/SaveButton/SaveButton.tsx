import styles from "./SaveButton.module.css";

type SaveButtonProps = {
  saving?: boolean;
  disabled?: boolean;
  label?: string;
};

export function SaveButton({
  saving = false,
  disabled = false,
  label = "저장하기",
}: SaveButtonProps) {
  return (
    <button
      type="submit"
      className={styles.button}
      disabled={saving || disabled}
    >
      {saving ? "저장 중..." : label}
    </button>
  );
}
