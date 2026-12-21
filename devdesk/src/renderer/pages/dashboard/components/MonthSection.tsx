import styles from "./MonthSection.module.css";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../../../shared/utils/formatDuration";
import type { ProjectTotal } from "../../../shared/utils/monthStats";
import { ActivityCalendar } from "../../../shared/components/ActivityCalendar/ActivityCalendar";

type DailyTotal = { workDate: string; totalSeconds: number };

type MonthSectionProps = {
  daily: DailyTotal[];
  byProject: ProjectTotal[];
  activeDays: number;
  elapsedDays: number;
  monthSeconds: number;
  todayKey: string;
  projectCount: number;
};

export default function MonthSection({
  daily,
  byProject,
  activeDays,
  elapsedDays,
  monthSeconds,
  todayKey,
  projectCount,
}: MonthSectionProps) {
  const maxProject = Math.max(1, ...byProject.map((item) => item.totalSeconds));
  const averageSeconds =
    activeDays > 0 ? Math.round(monthSeconds / activeDays) : 0;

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

        <ActivityCalendar
          month={todayKey.slice(0, 7)}
          days={daily}
          todayKey={todayKey}
          caption={`고정한 ${projectCount}개 프로젝트 합계`}
        />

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
