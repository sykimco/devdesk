export type WorkEntry = {
  projectId: string;
  projectName: string;
  workDate: string;
  totalSeconds: number;
};

export type ProjectTotal = {
  projectId: string;
  projectName: string;
  totalSeconds: number;
};

/** YYYY-MM-DD 를 로컬 기준으로 만든다. Date 의 UTC 변환을 피한다. */
export function toDateKey(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** 오늘로부터 거슬러 days 일치의 날짜 키를 오래된 순으로 만든다. */
export function recentDateKeys(days: number, today = new Date()): string[] {
  const keys: string[] = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const date = new Date(today);
    date.setDate(date.getDate() - offset);
    keys.push(toDateKey(date));
  }
  return keys;
}

/** 이번 달 1일부터 말일까지의 날짜 키를 만든다. */
export function monthDateKeys(today = new Date()): string[] {
  const year = today.getFullYear();
  const month = today.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const keys: string[] = [];
  for (let day = 1; day <= lastDay; day++) {
    keys.push(toDateKey(new Date(year, month, day)));
  }
  return keys;
}

/** 이번 달에서 오늘까지 지난 일수. 월초에 분모가 과하게 커지는 것을 막는다. */
export function elapsedDayCount(today = new Date()): number {
  return today.getDate();
}

/** 날짜별 합계. 기록이 없는 날은 0 으로 채운다. */
export function dailyTotals(
  entries: WorkEntry[],
  dateKeys: string[],
): { workDate: string; totalSeconds: number }[] {
  const byDate = new Map<string, number>();
  for (const entry of entries) {
    byDate.set(
      entry.workDate,
      (byDate.get(entry.workDate) ?? 0) + entry.totalSeconds,
    );
  }
  return dateKeys.map((workDate) => ({
    workDate,
    totalSeconds: byDate.get(workDate) ?? 0,
  }));
}

/** 프로젝트별 합계. 시간이 많은 순으로 정렬한다. */
export function projectTotals(entries: WorkEntry[]): ProjectTotal[] {
  const byProject = new Map<string, ProjectTotal>();
  for (const entry of entries) {
    const current = byProject.get(entry.projectId);
    if (current) {
      current.totalSeconds += entry.totalSeconds;
    } else {
      byProject.set(entry.projectId, {
        projectId: entry.projectId,
        projectName: entry.projectName,
        totalSeconds: entry.totalSeconds,
      });
    }
  }
  return [...byProject.values()].sort(
    (left, right) => right.totalSeconds - left.totalSeconds,
  );
}

/** 해당 월에 기록이 있는 날의 수. */
export function activeDayCount(
  entries: WorkEntry[],
  monthPrefix: string,
): number {
  const days = new Set(
    entries
      .filter(
        (entry) =>
          entry.workDate.startsWith(monthPrefix) && entry.totalSeconds > 0,
      )
      .map((entry) => entry.workDate),
  );
  return days.size;
}

/** 일자 막대 아래 눈금. 1일, 말일, 그리고 5일 간격만 표시한다. 전부 적으면 읽히지 않는다. */
export function tickLabel(day: number, lastDay: number): string | null {
  if (day === 1 || day === lastDay) return `${day}`;
  if (day % 5 === 0 && lastDay - day >= 2) return `${day}`;
  return null;
}
