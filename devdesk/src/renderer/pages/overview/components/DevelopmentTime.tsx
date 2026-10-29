import { Icon } from "../../../shared/components/ui";
import styles from "../OverviewPage.module.css";

const stats = [
  {
    label: "총 작업 시간",
    value: "21h 30m",
    comparison: "▲ 12% vs. last week",
    positive: true,
  },
  {
    label: "세션 수",
    value: "12",
    comparison: "▲ 3 vs. last week",
    positive: true,
  },
  {
    label: "평균 세션 시간",
    value: "1h 48m",
    comparison: "▼ 8% vs. last week",
    positive: false,
  },
  {
    label: "최근 작업",
    value: "3일 전",
    comparison: "2026-09-30",
    positive: null,
  },
] as const;
const hours = [3.5, 3, 4, 6, 3.5, 2, 3] as const;
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function DevelopmentTime() {
  return (
    <section className={styles.panel} aria-labelledby="development-time-title">
      <header className={styles.panelHeading}>
        <div>
          <h2 className={styles.panelTitle} id="development-time-title">
            <span className={styles.blueIcon}>
              <Icon name="sessions" size={19} />
            </span>{" "}
            Development Time
          </h2>
          <p className={styles.mutedNote}>작업 시간 요약 (이번 주)</p>
        </div>
        <button type="button" className={styles.textLink}>
          View Analytics →
        </button>
      </header>
      <dl className={styles.timeStats}>
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
            <small
              className={
                stat.positive === true
                  ? styles.green
                  : stat.positive === false
                    ? styles.red
                    : ""
              }
            >
              {stat.comparison}
            </small>
          </div>
        ))}
      </dl>
      <div className={styles.analyticsGrid}>
        <div className={styles.barChart}>
          <h3>일별 작업 시간 (이번 주)</h3>
          <div className={styles.bars}>
            {hours.map((hour, index) => (
              <div key={days[index]} className={styles.barColumn}>
                <div
                  className={styles.bar}
                  style={{ height: `${(hour / 6) * 100}%` }}
                />
                <span>{days[index]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.workTypes}>
          <h3>작업 유형 비율</h3>
          <div className={styles.donutRow}>
            <div className={styles.timeDonut}>
              <span>
                21h 30m<small>Total</small>
              </span>
            </div>
            <ul>
              <li>
                <i className={styles.blueDot} />
                코딩 <b>66%</b>
              </li>
              <li>
                <i className={styles.purpleDot} />
                리팩토링 <b>20%</b>
              </li>
              <li>
                <i className={styles.redDot} />
                설계 <b>14%</b>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DevelopmentTime;
