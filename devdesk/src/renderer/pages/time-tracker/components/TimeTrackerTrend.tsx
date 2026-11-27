import { getLocalDateKey } from "../../../features/time-tracker/timeTracker";
import type { DailyWorkTime } from "../../../shared/types/timeTracker";
import styles from "../TimeTrackerPage.module.css";

type Props = { days: DailyWorkTime[] };

function TimeTrackerTrend({ days }: Props) {
  const today = new Date();
  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - ((today.getDay() + 6) % 7),
  );
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + index,
    );
    const dateKey = getLocalDateKey(date.getTime());
    return {
      label: ["월", "화", "수", "목", "금", "토", "일"][index],
      hours:
        (days.find((day) => day.workDate === dateKey)?.totalSeconds ?? 0) /
        3600,
    };
  });
  const maxHours = Math.max(
    6,
    Math.ceil(Math.max(...week.map((day) => day.hours))),
  );

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img src="/icons/time-tracker/bars.svg" alt="" />
          주간 작업 추이
        </h2>
        <span className={styles.historyCaption}>이번 주</span>
      </header>
      <div className={styles.trendChart} aria-label="이번 주 날짜별 작업 시간">
        <div className={styles.chartAxis}>
          {[1, 0.8, 0.6, 0.4, 0.2, 0].map((ratio) => (
            <span key={ratio}>{Math.round(maxHours * ratio)}h</span>
          ))}
        </div>
        <div className={styles.chartBars}>
          {week.map((day) => (
            <div className={styles.chartColumn} key={day.label}>
              <div className={styles.chartBarArea}>
                <span
                  style={{
                    height: `${Math.min(100, (day.hours / maxHours) * 100)}%`,
                  }}
                  title={`${day.hours.toFixed(1)}시간`}
                />
              </div>
              <small>{day.label}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TimeTrackerTrend;
