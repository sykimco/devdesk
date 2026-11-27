import type { DatabaseSync } from "node:sqlite";
import type { DailyWorkTime } from "../../renderer/shared/types/timeTracker";

export class DailyWorkTimeRepository {
  constructor(private readonly db: DatabaseSync) {}

  addSeconds(projectId: string, workDate: string, seconds: number): void {
    if (!Number.isSafeInteger(seconds) || seconds < 0)
      throw new Error("작업 시간이 올바르지 않습니다.");
    if (seconds === 0) return;
    this.db
      .prepare(
        `
      INSERT INTO daily_work_times (project_id, work_date, total_seconds)
      VALUES (?, ?, ?)
      ON CONFLICT(project_id, work_date)
      DO UPDATE SET total_seconds = total_seconds + excluded.total_seconds
    `,
      )
      .run(projectId, workDate, seconds);
  }

  getSeconds(projectId: string, workDate: string): number {
    const row = this.db
      .prepare(
        `
      SELECT total_seconds AS totalSeconds
      FROM daily_work_times WHERE project_id = ? AND work_date = ?
    `,
      )
      .get(projectId, workDate) as { totalSeconds: number } | undefined;
    return row?.totalSeconds ?? 0;
  }

  list(projectId: string): DailyWorkTime[] {
    return this.db
      .prepare(
        `
      SELECT work_date AS workDate, total_seconds AS totalSeconds
      FROM daily_work_times WHERE project_id = ? ORDER BY work_date DESC
    `,
      )
      .all(projectId) as unknown as DailyWorkTime[];
  }
}
