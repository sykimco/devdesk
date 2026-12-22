import type { ReactNode } from "react";
import { Icon } from "../ui";
import styles from "./CollapsibleSection.module.css";

type CollapsibleSectionProps = {
  title: string;
  /** 접었을 때도 남겨 둘 한 줄 요약. 접는 순간 정보가 통째로 사라지지 않게 한다 */
  summary?: ReactNode;
  /** 제목 줄 오른쪽 끝 버튼. 눌러도 접히지 않는다 */
  action?: ReactNode;
  collapsed: boolean;
  onToggle: () => void;
  children: ReactNode;
};

/** 제목 줄 전체가 접기 버튼인 섹션. 대시보드에서 쓴다. */
export function CollapsibleSection({
  title,
  summary,
  action,
  collapsed,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={!collapsed}
          onClick={onToggle}
        >
          <Icon name={collapsed ? "chevronRight" : "chevronDown"} size={13} />
          <span className={styles.title}>{title}</span>
          {summary && (
            <span className={collapsed ? styles.summaryOn : styles.summary}>
              {summary}
            </span>
          )}
        </button>
        {action}
      </div>
      {!collapsed && <div className={styles.body}>{children}</div>}
    </section>
  );
}

export default CollapsibleSection;
