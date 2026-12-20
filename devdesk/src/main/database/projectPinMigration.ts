import type { DatabaseSync } from "node:sqlite";

export function ensureProjectPinnedAt(db: DatabaseSync): void {
  const columns = db
    .prepare("PRAGMA table_info(projects)")
    .all() as unknown as { name: string }[];
  if (!columns.some((column) => column.name === "pinned_at")) {
    db.exec("ALTER TABLE projects ADD COLUMN pinned_at TEXT");
  }
}
