import styles from "./MonthSection.module.css";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../utils/formatDuration";
import type { ProjectTotal } from "../utils/monthStats";

type DailyTotal = { workDate: string; totalSeconds: number };

type MonthSectionProps = {
  daily: DailyTotal[];
  byProject: ProjectTotal[];
  activeDays: number;
  elapsedDays: number;
  monthSeconds: number;
  todayKey: string;
};

/** 5일 간격과 말일에만 눈금을 둔다. 전부 적으면 읽히지 않는다. */
function tickLabel(day: number, lastDay: number): string | null {
  if (day === 1 || day === lastDay) return `${day}`;
  if (day % 5 === 0 && lastDay - day >= 2) return `${day}`;
  return null;
}

export default function MonthSection({
  daily,
  byProject,
  activeDays,
  elapsedDays,
  monthSeconds,
  todayKey,
}: MonthSectionProps) {
  const maxDaily = Math.max(1, ...daily.map((day) => day.totalSeconds));
  const maxProject = Math.max(1, ...byProject.map((item) => item.totalSeconds));
  const lastDay = daily.length;
  const averageSeconds =
    activeDays > 0 ? Math.round(monthSeconds / activeDays) : 0;

  const busiest = daily.reduce<DailyTotal | null>(
    (best, day) => (day.totalSeconds > (best?.totalSeconds ?? 0) ? day : best),
    null,
  );

  const chartLabel = busiest
    ? `일자별 작업 시간. ${activeDays}일 작업, 가장 많은 날은 ${busiest.workDate} ${formatDuration(busiest.totalSeconds)}.`
    : "일자별 작업 시간. 기록 없음.";

  if (monthSeconds === 0) {
    return (
      <section>
        <SectionHeader title="This month" />
        <EmptyState
          message="측정한 작업 시간이 없습니다."
          hint="프로젝트에서 Start Tracking 을 누르면 여기에 표시됩니다."
        />
      </section>
    );
  }

  return (
    <section>
      <SectionHeader title="This month" />
      <Card className={styles.card}>
        <div className={styles.stats}>
          <div>
            <p className={styles.statLabel}>Active days</p>
            <p className={styles.statValue}>
              {activeDays}
              <span className={styles.statSub}> / {elapsedDays}</span>
            </p>
          </div>
          <div>
            <p className={styles.statLabel}>Tracked</p>
            <p className={styles.statValue}>{formatDuration(monthSeconds)}</p>
          </div>
          <div>
            <p className={styles.statLabel}>Daily avg</p>
            <p className={styles.statValue}>{formatDuration(averageSeconds)}</p>
          </div>
        </div>

        <div className={styles.bars} role="img" aria-label={chartLabel}>
          {daily.map((day) => {
            const isFuture = day.workDate > todayKey;
            const barClass = isFuture
              ? styles.barFuture
              : day.workDate === todayKey && day.totalSeconds > 0
                ? styles.barToday
                : day.totalSeconds > 0
                  ? styles.bar
                  : styles.barEmpty;
            return (
              <div
                key={day.workDate}
                className={barClass}
                style={{
                  height: `${Math.max(6, (day.totalSeconds / maxDaily) * 100)}%`,
                }}
              />
            );
          })}
        </div>

        <div className={styles.ticks} aria-hidden="true">
          {daily.map((day, index) => {
            const label = tickLabel(index + 1, lastDay);
            return (
              <span
                key={day.workDate}
                className={
                  day.workDate === todayKey ? styles.tickToday : styles.tick
                }
              >
                {label}
              </span>
            );
          })}
        </div>

        <p className={styles.caption}>이번 달 일자별 작업 시간 합계</p>

        <div className={styles.projectList}>
          {byProject.length === 0 ? (
            <EmptyState message="기록된 작업 시간이 없습니다" />
          ) : (
            byProject.map((item) => (
              <div key={item.projectId} className={styles.projectRow}>
                <span className={styles.projectName}>{item.projectName}</span>
                <div className={styles.projectTrack}>
                  <div
                    className={styles.projectFill}
                    style={{
                      width: `${(item.totalSeconds / maxProject) * 100}%`,
                    }}
                  />
                </div>
                <span className={styles.projectValue}>
                  {formatDuration(item.totalSeconds)}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </section>
  );
}
