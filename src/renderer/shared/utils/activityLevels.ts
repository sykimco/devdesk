/** 농도 단계. 0 은 기록 없음, 1~3 은 많아질수록 진하다. */
export type ActivityLevel = 0 | 1 | 2 | 3;

export const ACTIVITY_LEVELS = 3;

/**
 * 그날 작업량을 농도 단계로 바꾼다.
 * 최대값을 3등분해 나누므로, 같은 달 안에서는 색이 일관된다.
 */
export function activityLevel(
  totalSeconds: number,
  maxSeconds: number,
): ActivityLevel {
  if (totalSeconds <= 0 || maxSeconds <= 0) return 0;
  const ratio = Math.min(1, totalSeconds / maxSeconds);
  const level = Math.ceil(ratio * ACTIVITY_LEVELS);
  return Math.min(ACTIVITY_LEVELS, Math.max(1, level)) as ActivityLevel;
}

/** 달력 한 칸의 뜻. 날짜가 없는 칸은 null 로 채운다. */
export type CalendarCell = {
  day: number;
  dateKey: string;
  totalSeconds: number;
  level: ActivityLevel;
  isFuture: boolean;
};

/**
 * YYYY-MM 한 달치 달력 칸을 만든다.
 * 앞의 null 은 1일 요일만큼의 빈 칸이다.
 */
export function buildCalendarCells(
  month: string,
  days: { workDate: string; totalSeconds: number }[],
  todayKey: string,
): (CalendarCell | null)[] {
  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5, 7)) - 1;
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  const leading = new Date(year, monthIndex, 1).getDay();

  const byDate = new Map<string, number>();
  for (const entry of days) {
    byDate.set(
      entry.workDate,
      (byDate.get(entry.workDate) ?? 0) + entry.totalSeconds,
    );
  }

  const monthTotals: number[] = [];
  for (let day = 1; day <= lastDay; day++) {
    const dateKey = `${month}-${String(day).padStart(2, "0")}`;
    monthTotals.push(byDate.get(dateKey) ?? 0);
  }
  const maxSeconds = Math.max(0, ...monthTotals);

  const cells: (CalendarCell | null)[] = Array.from(
    { length: leading },
    () => null,
  );
  for (let day = 1; day <= lastDay; day++) {
    const dateKey = `${month}-${String(day).padStart(2, "0")}`;
    const totalSeconds = byDate.get(dateKey) ?? 0;
    cells.push({
      day,
      dateKey,
      totalSeconds,
      level: activityLevel(totalSeconds, maxSeconds),
      isFuture: dateKey > todayKey,
    });
  }
  return cells;
}
