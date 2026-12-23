import type { DailyWorkTime } from "../../shared/types/timeTracker";
import { formatDuration } from "../../shared/utils/formatDuration";

/** YYYY-MM-DD 두 개 사이 날짜 수. 시간대 영향을 받지 않게 UTC 정오로 계산한다. */
function daysBetween(fromKey: string, toKey: string): number {
  const at = (key: string) => Date.parse(`${key}T12:00:00Z`);
  return Math.round((at(toKey) - at(fromKey)) / 86_400_000);
}

/**
 * 마지막으로 작업한 날을 "오늘 2h 10m", "어제", "12일 전" 처럼 적는다.
 * 고정을 풀 프로젝트를 고를 때 기준으로 쓴다.
 */
export function lastWorkLabel(days: DailyWorkTime[], todayKey: string): string {
  const worked = days
    .filter((day) => day.totalSeconds > 0)
    .sort((a, b) => b.workDate.localeCompare(a.workDate));
  const last = worked[0];
  if (!last) return "기록 없음";
  const gap = daysBetween(last.workDate, todayKey);
  if (gap <= 0) return `오늘 ${formatDuration(last.totalSeconds)}`;
  if (gap === 1) return "어제";
  if (gap < 30) return `${gap}일 전`;
  if (gap < 365) return `${Math.floor(gap / 30)}개월 전`;
  return `${Math.floor(gap / 365)}년 전`;
}
