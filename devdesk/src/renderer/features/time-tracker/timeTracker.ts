export interface TimeTracker {
  dateKey: string;
  elapsedMs: number;
  startedAt: number | null;
}

export function getLocalDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getTodayElapsedMs(
  timer: TimeTracker | undefined,
  now: number,
): number {
  if (!timer) return 0;
  const today = getLocalDateKey(now);
  const previous = timer.dateKey === today ? timer.elapsedMs : 0;
  if (timer.startedAt === null) return previous;
  const day = new Date(now);
  const midnight = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
  ).getTime();
  return previous + Math.max(0, now - Math.max(timer.startedAt, midnight));
}

export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds % 60).padStart(2, "0")}s`;
}
