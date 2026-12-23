import { buildCalendarCells } from "../../utils/activityLevels";
import { formatDuration } from "../../utils/formatDuration";
import styles from "./ActivityCalendar.module.css";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

type ActivityCalendarProps = {
  /** YYYY-MM */
  month: string;
  days: { workDate: string; totalSeconds: number }[];
  /** YYYY-MM-DD */
  todayKey: string;
  /** 무엇의 합계인지 알려준다. 화면마다 범위가 달라 반드시 적는다. */
  caption?: string;
  selectedDate?: string;
  onSelectDate?: (dateKey: string) => void;
};

export function ActivityCalendar({
  month,
  days,
  todayKey,
  caption,
  selectedDate,
  onSelectDate,
}: ActivityCalendarProps) {
  const cells = buildCalendarCells(month, days, todayKey);

  return (
    <div className={styles.calendar}>
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div
        className={styles.grid}
        role="grid"
        aria-label={`${month} 작업 기록`}
      >
        {cells.map((cell, index) => {
          if (!cell) return <span key={`blank-${index}`} />;

          const className = [
            cell.isFuture ? styles.future : styles[`level${cell.level}`],
            cell.dateKey === todayKey ? styles.today : "",
            cell.dateKey === selectedDate ? styles.selected : "",
          ]
            .filter(Boolean)
            .join(" ");

          const label = `${cell.day}일 ${formatDuration(cell.totalSeconds)}`;
          // 칸이 가로로 넓어 날짜 옆에 시간이 들어간다. 눌러보지 않아도 그날 얼마나 했는지 보인다.
          const inner = (
            <>
              <span className={styles.day}>{cell.day}</span>
              {cell.totalSeconds > 0 && (
                <span className={styles.total}>
                  {formatDuration(cell.totalSeconds)}
                </span>
              )}
            </>
          );

          return onSelectDate && !cell.isFuture ? (
            <button
              key={cell.dateKey}
              type="button"
              className={className}
              aria-label={label}
              aria-pressed={cell.dateKey === selectedDate}
              onClick={() => onSelectDate(cell.dateKey)}
            >
              {inner}
            </button>
          ) : (
            <span key={cell.dateKey} className={className} title={label}>
              {inner}
            </span>
          );
        })}
      </div>

      <div className={styles.legend}>
        <span>적음</span>
        <span className={styles.swatch0} />
        <span className={styles.swatch1} />
        <span className={styles.swatch2} />
        <span className={styles.swatch3} />
        <span>많음</span>
        {caption && <span className={styles.caption}>{caption}</span>}
      </div>
    </div>
  );
}

export default ActivityCalendar;
