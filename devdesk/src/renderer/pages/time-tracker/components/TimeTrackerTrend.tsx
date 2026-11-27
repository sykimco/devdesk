import styles from "../TimeTrackerPage.module.css";

const weeklyHours = [2, 3, 1.7, 4, 5.1, 2.5, 0.2];
const weekdayLabels = ["월", "화", "수", "목", "금", "토", "일"];

function TimeTrackerTrend() {
  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img src="/icons/time-tracker/bars.svg" alt="" />
          주간 작업 추이
        </h2>
        <div className={styles.weekControls}>
          <button type="button" disabled aria-label="이전 주">
            ‹
          </button>
          <span>이번 주</span>
          <button type="button" disabled aria-label="다음 주">
            ›
          </button>
        </div>
      </header>
      <div className={styles.trendChart} aria-label="주간 작업 시간 목업 차트">
        <div className={styles.chartAxis}>
          {["6h", "5h", "4h", "3h", "2h", "1h", "0h"].map((hour) => (
            <span key={hour}>{hour}</span>
          ))}
        </div>
        <div className={styles.chartBars}>
          {weeklyHours.map((hours, index) => (
            <div className={styles.chartColumn} key={weekdayLabels[index]}>
              <div className={styles.chartBarArea}>
                <span style={{ height: `${(hours / 6) * 100}%` }} />
              </div>
              <small>{weekdayLabels[index]}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TimeTrackerTrend;
