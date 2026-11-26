import styles from "./MoreButton.module.css";

type MoreButtonProps = {
  label: string;
  onClick?: () => void;
};

export function MoreButton({ label, onClick }: MoreButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={!onClick}
    >
      ⋮
    </button>
  );
}
