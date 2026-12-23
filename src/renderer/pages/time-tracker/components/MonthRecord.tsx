import { useState } from "react";
import { ActivityCalendar } from "../../../shared/components/ActivityCalendar/ActivityCalendar";
import { CalendarBreakdown } from "../../../shared/components/CalendarBreakdown/CalendarBreakdown";
import type { DailyWorkTime } from "../../../shared/types/timeTracker";
import { weekTotals } from "../../../shared/utils/monthStats";
import styles from "./MonthRecord.module.css";

type MonthRecordProps = {
  days: DailyWorkTime[];
  /** YYYY-MM-DD */
  todayKey: string;
  monthSeconds: number;
};

/** 한 프로젝트의 이번 달 달력과, 이번 달 전체 또는 고른 날의 시간을 보여준다. */
export default function MonthRecord({
  days,
  todayKey,
  monthSeconds,
}: MonthRecordProps) {
  // null 이면 이번 달 전체다.
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const month = todayKey.slice(0, 7);
  const selectedDay = selectedDate ? Number(selectedDate.slice(8, 10)) : null;
  const totalSeconds = selectedDate
    ? days.find((day) => day.workDate === selectedDate)?.totalSeconds ?? 0
    : monthSeconds;

  return (
    <section className={styles.block}>
      <p className={styles.label}>{month}</p>
      <ActivityCalendar
        month={month}
        days={days}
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
        totalSeconds={totalSeconds}
        // 날을 골라도 주별 줄은 그대로 두고, 그날이 든 주만 밝게 남긴다.
        rows={weekTotals(month, days).map((week) => ({
          key: String(week.startDay),
          label:
            week.startDay === week.endDay
              ? `${week.startDay}일`
              : `${week.startDay}~${week.endDay}일`,
          totalSeconds: week.totalSeconds,
          muted:
            selectedDay === null
              ? week.totalSeconds === 0
              : selectedDay < week.startDay || selectedDay > week.endDay,
        }))}
        onClear={() => setSelectedDate(null)}
      />
    </section>
  );
}
