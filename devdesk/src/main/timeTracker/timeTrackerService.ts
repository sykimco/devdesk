import type {
  DailyWorkTime,
  TimeTrackerSnapshot,
} from "../../renderer/shared/types/timeTracker";

type WorkTimeStore = {
  addSeconds(projectId: string, workDate: string, seconds: number): void;
  getSeconds(projectId: string, workDate: string): number;
  list(projectId: string): DailyWorkTime[];
};

type ActiveTimer = {
  projectId: string;
  startedAt: number;
  lastSavedAt: number;
};

export function localDateKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function nextMidnight(timestamp: number): number {
  const date = new Date(timestamp);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + 1,
  ).getTime();
}

export class TimeTrackerService {
  private active: ActiveTimer | null = null;
  private remainders = new Map<string, number>();

  constructor(
    private readonly store: WorkTimeStore,
    private readonly now: () => number = Date.now,
  ) {}

  start(projectId: string): TimeTrackerSnapshot {
    if (this.active?.projectId === projectId) return this.snapshot(projectId);
    // 한 번에 한 프로젝트만 잰다. 다른 프로젝트를 말없이 멈추지 않고 거절한다.
    if (this.active)
      throw new Error("다른 프로젝트를 측정하고 있습니다. 그 프로젝트를 먼저 멈춰 주세요.");
    const startedAt = this.now();
    this.active = { projectId, startedAt, lastSavedAt: startedAt };
    return this.snapshot(projectId);
  }

  pause(projectId: string): TimeTrackerSnapshot {
    if (this.active?.projectId === projectId) {
      this.flush(this.now());
      this.active = null;
    }
    return this.snapshot(projectId);
  }

  flush(now = this.now()): void {
    const active = this.active;
    if (!active || now <= active.lastSavedAt) return;
    let cursor = active.lastSavedAt;
    while (cursor < now) {
      const end = Math.min(now, nextMidnight(cursor));
      const date = localDateKey(cursor);
      const key = active.projectId;
      const totalMs = (this.remainders.get(key) ?? 0) + end - cursor;
      const seconds = Math.floor(totalMs / 1000);
      this.store.addSeconds(active.projectId, date, seconds);
      this.remainders.set(key, totalMs - seconds * 1000);
      cursor = end;
      active.lastSavedAt = cursor;
    }
  }

  snapshot(projectId: string): TimeTrackerSnapshot {
    const now = this.now();
    const workDate = localDateKey(now);
    const running = this.active?.projectId === projectId ? this.active : null;
    const pendingMs =
      running && now > running.lastSavedAt
        ? now -
          Math.max(
            running.lastSavedAt,
            new Date(
              new Date(now).getFullYear(),
              new Date(now).getMonth(),
              new Date(now).getDate(),
            ).getTime(),
          )
        : 0;
    const remainder = this.remainders.get(projectId) ?? 0;
    return {
      projectId,
      workDate,
      totalSeconds:
        this.store.getSeconds(projectId, workDate) +
        Math.floor((remainder + pendingMs) / 1000),
      isRunning: Boolean(running),
      startedAt: running?.startedAt ?? null,
    };
  }

  list(projectId: string): DailyWorkTime[] {
    return this.store.list(projectId);
  }

  activeProjectId(): string | null {
    return this.active?.projectId ?? null;
  }
}
