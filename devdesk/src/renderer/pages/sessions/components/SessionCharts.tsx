import styles from "../SessionsPage.module.css";

type Period = "week" | "month" | "all";
type Props = { period: Period; onPeriodChange: (period: Period) => void };
const dailyHours = [2.5, 4, 4.2, 6, 3.5, 3, 2.7];
const days = ["10/06", "10/07", "10/08", "10/09", "10/10", "10/11", "10/12"];
const distribution = [
  {
    label: "개발 (Coding)",
    duration: "12h 30m",
    percent: 58,
    color: "#5b83ff",
  },
  {
    label: "디자인/기획 (Design)",
    duration: "3h 20m",
    percent: 16,
    color: "#b875ed",
  },
  { label: "학습 (Study)", duration: "3h 10m", percent: 14, color: "#4fd995" },
  {
    label: "문서 (Document)",
    duration: "1h 20m",
    percent: 6,
    color: "#ffae42",
  },
  { label: "기타 (Other)", duration: "1h 10m", percent: 6, color: "#9baccc" },
];

function SessionCharts({ period, onPeriodChange }: Props) {
  return (
    <div className={styles.chartGrid}>
      <section className={styles.panel}>
        <header className={styles.panelHeader}>
          <h2>
            <img
              className={styles.blueIcon}
              src="/icons/sessions/chart.svg"
              alt=""
            />{" "}
            작업 시간 추이
          </h2>
          <div className={styles.periodTabs}>
            {(
              [
                ["week", "이번 주"],
                ["month", "이번 달"],
                ["all", "전체"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                className={period === key ? styles.selectedPeriod : undefined}
                onClick={() => onPeriodChange(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </header>
        <div className={styles.barChart} aria-label="일별 작업 시간 목업 차트">
          <div className={styles.axis}>
            <span>6h</span>
            <span>4h</span>
            <span>2h</span>
            <span>0h</span>
          </div>
          <div className={styles.bars}>
            {dailyHours.map((hours, index) => (
              <div className={styles.barColumn} key={days[index]}>
                <div className={styles.barArea}>
                  <span
                    style={{ height: `${(hours / 6) * 100}%` }}
                    title={`${hours}시간`}
                  />
                </div>
                <small>{days[index]}</small>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.panel}>
        <header className={styles.panelHeader}>
          <h2>
            <img
              className={styles.blueIcon}
              src="/icons/sessions/pie.svg"
              alt=""
            />{" "}
            작업 분포
          </h2>
        </header>
        <div className={styles.distribution}>
          <div className={styles.donut}>
            <div>
              <strong>21h 30m</strong>
              <small>Total</small>
            </div>
          </div>
          <ul className={styles.legend}>
            {distribution.map((item) => (
              <li key={item.label}>
                <i style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
                <b>{item.duration}</b>
                <small>{item.percent}%</small>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default SessionCharts;
