import type { DatabaseSync } from "node:sqlite";

export function ensureProjectDailyGoal(db: DatabaseSync): void {
  const columns = db
    .prepare("PRAGMA table_info(projects)")
    .all() as unknown as { name: string }[];
  if (!columns.some((column) => column.name === "daily_goal_minutes")) {
    db.exec(
      "ALTER TABLE projects ADD COLUMN daily_goal_minutes INTEGER NOT NULL DEFAULT 240 CHECK (daily_goal_minutes BETWEEN 1 AND 1440)",
    );
  }
}
