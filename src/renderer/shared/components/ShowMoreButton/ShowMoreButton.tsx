import { Icon } from "../ui";
import styles from "./ShowMoreButton.module.css";

type ShowMoreButtonProps = {
  expanded: boolean;
  /** 접혀 있을 때 숨겨진 개수. 몇 개가 더 있는지 알아야 누를지 정할 수 있다. */
  hiddenCount: number;
  /** 개수 앞에 붙일 말. 예: "최근 50개 중" */
  prefix?: string;
  onToggle: () => void;
};

export function ShowMoreButton({
  expanded,
  hiddenCount,
  prefix,
  onToggle,
}: ShowMoreButtonProps) {
  if (!expanded && hiddenCount <= 0) return null;

  return (
    <button
      type="button"
      className={styles.button}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <Icon name={expanded ? "chevronUp" : "chevronDown"} size={11} />
      {expanded
        ? "접기"
        : `${prefix ? `${prefix} ` : ""}${hiddenCount}개 더 보기`}
    </button>
  );
}

export default ShowMoreButton;
