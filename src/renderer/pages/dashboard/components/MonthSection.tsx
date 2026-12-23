import { useState } from "react";
import styles from "./MonthSection.module.css";
import { EmptyState } from "../../../shared/components/ui";
import { CollapsibleSection } from "../../../shared/components/CollapsibleSection/CollapsibleSection";
import { formatDuration } from "../../../shared/utils/formatDuration";
import { projectTotals, type WorkEntry } from "../../../shared/utils/monthStats";
import { ActivityCalendar } from "../../../shared/components/ActivityCalendar/ActivityCalendar";

type DailyTotal = { workDate: string; totalSeconds: number };

type MonthSectionProps = {
  daily: DailyTotal[];
  /** 이번 달 작업 기록. 고른 날의 내역을 여기서 계산한다 */
  monthEntries: WorkEntry[];
  activeDays: number;
  elapsedDays: number;
  monthSeconds: number;
  todayKey: string;
  collapsed: boolean;
  onToggle: () => void;
};

/** 달력에서 고른 날 하루치를 프로젝트별로 보여준다. */
function DayBreakdown({
  entries,
  dateKey,
}: {
  entries: WorkEntry[];
  dateKey: string;
}) {
  // 0분인 프로젝트는 막대도 보이지 않고 알려주는 것도 없어 빼 둔다.
  const byProject = projectTotals(
    entries.filter((entry) => entry.workDate === dateKey),
  ).filter((item) => item.totalSeconds > 0);
  const total = byProject.reduce((sum, item) => sum + item.totalSeconds, 0);
  const max = Math.max(1, ...byProject.map((item) => item.totalSeconds));
  const [, month, day] = dateKey.split("-");

  return (
    <div className={styles.day}>
      <p className={styles.dayHead}>
        {Number(month)}월 {Number(day)}일
        <span className={styles.dayTotal}>
          {total > 0 ? formatDuration(total) : "기록 없음"}
        </span>
      </p>
      {byProject.length === 0 ? (
        <p className={styles.dayEmpty}>이 날은 측정한 시간이 없어요.</p>
      ) : (
        <div className={styles.projectList}>
          {byProject.map((item) => (
            <div key={item.projectId} className={styles.projectRow}>
              <span className={styles.projectName}>{item.projectName}</span>
              <div className={styles.projectTrack}>
                <div
                  className={styles.projectFill}
                  style={{ width: `${(item.totalSeconds / max) * 100}%` }}
                />
              </div>
              <span className={styles.projectValue}>
                {formatDuration(item.totalSeconds)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MonthSection({
  daily,
  monthEntries,
  activeDays,
  elapsedDays,
  monthSeconds,
  todayKey,
  collapsed,
  onToggle,
}: MonthSectionProps) {
  // 어느 날을 보고 있는지는 이 섹션만 쓰는 표시 상태다.
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const averageSeconds =
    activeDays > 0 ? Math.round(monthSeconds / activeDays) : 0;

  const summary =
    monthSeconds > 0
      ? `${formatDuration(monthSeconds)}, ${activeDays}일`
      : undefined;

  return (
    <CollapsibleSection
      title="This month"
      summary={summary}
      collapsed={collapsed}
      onToggle={onToggle}
    >
      {monthSeconds === 0 ? (
        <EmptyState
          message="측정한 작업 시간이 없습니다."
          hint="프로젝트에서 Start Tracking 을 누르면 여기에 표시됩니다."
        />
      ) : (
        <>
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
              <p className={styles.statValue}>
                {formatDuration(averageSeconds)}
              </p>
            </div>
          </div>

          {/* 달력이 고정 폭이라 넓은 창에서는 가운데에 둔다. 숫자 줄도 같은 축에 맞춘다. */}
          <div className={styles.center}>
            <ActivityCalendar
              month={todayKey.slice(0, 7)}
              days={daily}
              todayKey={todayKey}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
            <DayBreakdown entries={monthEntries} dateKey={selectedDate} />
          </div>
        </>
      )}
    </CollapsibleSection>
  );
}
