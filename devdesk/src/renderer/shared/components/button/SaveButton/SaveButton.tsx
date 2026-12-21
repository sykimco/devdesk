import { Spinner } from "../../Spinner/Spinner";
import styles from "./SaveButton.module.css";

type SaveButtonProps = {
  saving?: boolean;
  disabled?: boolean;
  label?: string;
};

export function SaveButton({
  saving = false,
  disabled = false,
  label = "저장",
}: SaveButtonProps) {
  return (
    <button
      type="submit"
      className={saving || disabled ? styles.buttonOff : styles.button}
      disabled={saving || disabled}
    >
      {saving && <Spinner size="sm" />}
      {saving ? "저장 중" : label}
    </button>
  );
}
