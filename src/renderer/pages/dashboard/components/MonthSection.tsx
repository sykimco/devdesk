import { useState } from "react";
import styles from "./MonthSection.module.css";
import { CollapsibleSection } from "../../../shared/components/CollapsibleSection/CollapsibleSection";
import { formatDuration } from "../../../shared/utils/formatDuration";
import {
  projectBreakdown,
  type WorkEntry,
} from "../../../shared/utils/monthStats";
import { ActivityCalendar } from "../../../shared/components/ActivityCalendar/ActivityCalendar";
import { CalendarBreakdown } from "../../../shared/components/CalendarBreakdown/CalendarBreakdown";

type DailyTotal = { workDate: string; totalSeconds: number };

type MonthSectionProps = {
  daily: DailyTotal[];
  /** 이번 달 작업 기록. 아래 칸의 프로젝트별 시간을 여기서 계산한다 */
  monthEntries: WorkEntry[];
  activeDays: number;
  elapsedDays: number;
  monthSeconds: number;
  todayKey: string;
  collapsed: boolean;
  onToggle: () => void;
};

/** 아래 칸에 한 번에 보여줄 프로젝트 수. 넘으면 나머지를 한 줄로 묶는다. */
const PROJECT_LIMIT = 3;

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
  // 어느 날을 보고 있는지는 이 섹션만 쓰는 표시 상태다. null 이면 이번 달 전체다.
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const month = todayKey.slice(0, 7);
  const breakdown = projectBreakdown(monthEntries, selectedDate, PROJECT_LIMIT);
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
      {/* 기록이 없어도 달력은 남긴다. 숨기면 매달 1일마다 화면이 크게 바뀐다. */}
      <div className={styles.center}>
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
              {activeDays > 0 ? formatDuration(averageSeconds) : "-"}
            </p>
          </div>
        </div>

        <ActivityCalendar
          month={month}
          days={daily}
          todayKey={todayKey}
          selectedDate={selectedDate ?? undefined}
          // 고른 날을 다시 누르면 이번 달 전체로 돌아간다.
          onSelectDate={(dateKey) =>
            setSelectedDate((current) => (current === dateKey ? null : dateKey))
          }
        />
        <CalendarBreakdown
          month={month}
          selectedDate={selectedDate}
          totalSeconds={breakdown.totalSeconds}
          rows={breakdown.rows.map((item) => ({
            key: item.projectId,
            label: item.projectName,
            totalSeconds: item.totalSeconds,
            muted: item.totalSeconds === 0,
          }))}
          hidden={{
            count: breakdown.hiddenCount,
            totalSeconds: breakdown.hiddenSeconds,
          }}
          emptyHint="프로젝트에서 Start Tracking 을 누르면 여기에 표시됩니다."
          onClear={() => setSelectedDate(null)}
        />
      </div>
    </CollapsibleSection>
  );
}
