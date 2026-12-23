import { formatDuration } from "../../utils/formatDuration";
import styles from "./CalendarBreakdown.module.css";

export type BreakdownRow = {
  key: string;
  label: string;
  totalSeconds: number;
  /** 고른 날과 상관없는 줄. 빼지 않고 흐리게 남긴다 */
  muted: boolean;
};

type CalendarBreakdownProps = {
  /** YYYY-MM */
  month: string;
  /** 고르지 않았으면 null. 이번 달 전체를 보여준다 */
  selectedDate: string | null;
  totalSeconds: number;
  rows: BreakdownRow[];
  /** 상한에 걸려 rows 에 담지 못한 줄의 요약 */
  hidden?: { count: number; totalSeconds: number };
  /** rows 가 비었을 때 보여줄 안내 */
  emptyHint?: string;
  onClear: () => void;
};

/** 활동 달력 아래에서 이번 달 전체 또는 고른 날의 시간을 막대로 나눠 보여준다. */
export function CalendarBreakdown({
  month,
  selectedDate,
  totalSeconds,
  rows,
  hidden,
  emptyHint,
  onClear,
}: CalendarBreakdownProps) {
  const max = Math.max(1, ...rows.map((row) => row.totalSeconds));
  const monthLabel = `${Number(month.slice(5, 7))}월`;
  const title = selectedDate
    ? `${monthLabel} ${Number(selectedDate.slice(8, 10))}일`
    : `${monthLabel} 전체`;

  return (
    // 고른 날이 바뀔 때만 읽어 준다. 측정 중에는 합계가 계속 바뀐다.
    <div className={styles.breakdown} aria-live={selectedDate ? "polite" : "off"}>
      <div className={styles.head}>
        <p className={styles.title}>{title}</p>
        <p className={styles.total}>
          {totalSeconds > 0
            ? formatDuration(totalSeconds)
            : "측정한 시간이 없어요"}
        </p>
        {selectedDate && (
          <button type="button" className={styles.clearButton} onClick={onClear}>
            이번 달 전체 보기
          </button>
        )}
      </div>

      <div className={styles.list}>
        {rows.length === 0 && emptyHint && (
          <p className={styles.emptyHint}>{emptyHint}</p>
        )}
        {rows.map((row) => (
          <div key={row.key} className={row.muted ? styles.rowMuted : styles.row}>
            <span className={styles.name}>{row.label}</span>
            <div className={styles.track}>
              <div
                className={styles.fill}
                style={{ width: `${(row.totalSeconds / max) * 100}%` }}
              />
            </div>
            <span className={styles.value}>
              {row.totalSeconds > 0 ? formatDuration(row.totalSeconds) : "-"}
            </span>
          </div>
        ))}
        {hidden && hidden.count > 0 && (
          <p className={styles.hiddenRow}>
            <span>외 {hidden.count}개</span>
            <span className={styles.value}>
              {formatDuration(hidden.totalSeconds)}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

export default CalendarBreakdown;
