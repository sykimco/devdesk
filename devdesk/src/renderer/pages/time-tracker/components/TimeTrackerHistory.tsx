import type { DailyWorkTime } from "../../../shared/types/timeTracker";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  days: DailyWorkTime[];
  selectedDate: string;
  canStart: boolean;
  onStart: () => void;
};

function TimeTrackerHistory({ days, selectedDate, canStart, onStart }: Props) {
  const selected = days.find((day) => day.workDate === selectedDate);
  const recent = [...days]
    .sort((left, right) => right.workDate.localeCompare(left.workDate))
    .slice(0, 5);
  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img src="/icons/time-tracker/list.svg" alt="" />
          작업 기록
        </h2>
        <span className={styles.historyCaption}>날짜별 누적 시간</span>
      </header>
      {selected && (
        <div className={styles.historyHeading}>
          <h3>{selectedDate}</h3>
          <span>
            {Math.floor(selected.totalSeconds / 3600)}h{" "}
            {Math.floor((selected.totalSeconds % 3600) / 60)}m
          </span>
        </div>
      )}
      {recent.length === 0 ? (
        <div className={styles.historyEmpty}>
          <strong>기록된 작업이 없습니다.</strong>
          <p>지금 시간 추적을 시작하고 작업 시간을 기록해보세요.</p>
          {canStart && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={onStart}
            >
              ▶ &nbsp; 추적 시작
            </button>
          )}
        </div>
      ) : (
        <div className={styles.historyList}>
          {recent.map((day) => (
            <article className={styles.historyEntry} key={day.workDate}>
              <strong>{day.workDate}</strong>
              <span>
                {Math.floor(day.totalSeconds / 3600)}h{" "}
                {String(Math.floor((day.totalSeconds % 3600) / 60)).padStart(
                  2,
                  "0",
                )}
                m
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default TimeTrackerHistory;
