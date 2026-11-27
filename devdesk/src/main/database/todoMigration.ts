import type { DatabaseSync } from "node:sqlite";

export function migrateTodos(db: DatabaseSync): void {
  const columns = db.prepare("PRAGMA table_info(todos)").all() as unknown as {
    name: string;
  }[];
  if (!columns.some((column) => column.name === "priority")) return;

  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec(`
      CREATE TABLE todos_without_priority (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        text TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
      );
      INSERT INTO todos_without_priority (id, project_id, text, done, created_at)
      SELECT id, project_id, text, done, created_at FROM todos;
      DROP TABLE todos;
      ALTER TABLE todos_without_priority RENAME TO todos;
    `);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
