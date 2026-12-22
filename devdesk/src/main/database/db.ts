import { app } from "electron";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { migrateTodos } from "./todoMigration";
import { ensureProjectPinnedAt } from "./projectPinMigration";

export function initDatabase() {
  const dbPath = path.join(app.getPath("userData"), "devdesk.sqlite");

  const db = new DatabaseSync(dbPath);

  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
        CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        project_path TEXT NOT NULL,
        start_date TEXT,
        target_date TEXT,
        status TEXT NOT NULL DEFAULT 'active'
            CHECK (status IN ('active', 'paused')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

        CREATE TABLE IF NOT EXISTS project_features (
        project_id TEXT NOT NULL,
        feature_key TEXT NOT NULL,

        PRIMARY KEY (project_id, feature_key),

        FOREIGN KEY (project_id)
            REFERENCES projects(id)
            ON DELETE CASCADE
    );

        CREATE TABLE IF NOT EXISTS todos (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            text TEXT NOT NULL,
            done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0,1)),
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS project_notes (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_project_notes_updated
            ON project_notes(project_id, updated_at DESC);

        CREATE TABLE IF NOT EXISTS plan_versions (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            name TEXT NOT NULL,
            version TEXT NOT NULL,
            goal TEXT NOT NULL,
            target_date TEXT,
            sort_order INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (project_id, name),
            UNIQUE (id, project_id),
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
            );

        CREATE TABLE IF NOT EXISTS plan_items (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            version_id TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'planned'
                CHECK (status IN ('planned', 'in_progress', 'completed')),
            priority TEXT NOT NULL DEFAULT 'medium'
                CHECK (priority IN ('high', 'medium', 'low')),
            target_date TEXT,
            acceptance_criteria TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (version_id, project_id)
                REFERENCES plan_versions(id, project_id) ON DELETE CASCADE
            );

        CREATE INDEX IF NOT EXISTS idx_plan_versions_project
            ON plan_versions(project_id, sort_order);

            CREATE INDEX IF NOT EXISTS idx_plan_items_project_version
            ON plan_items(project_id, version_id, sort_order);

        CREATE TABLE IF NOT EXISTS daily_work_times (
            project_id TEXT NOT NULL,
            work_date TEXT NOT NULL,
            total_seconds INTEGER NOT NULL DEFAULT 0 CHECK (total_seconds >= 0),
            PRIMARY KEY (project_id, work_date),
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS dependency_rules (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            from_pattern TEXT NOT NULL,
            to_pattern TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_dependency_rules_project
            ON dependency_rules(project_id);
        `);

  migrateTodos(db);

  ensureProjectPinnedAt(db);

  const versionColumns = db
    .prepare("PRAGMA table_info(plan_versions)")
    .all() as unknown as { name: string }[];

  if (!versionColumns.some((column) => column.name === "version")) {
    db.exec(
      "ALTER TABLE plan_versions ADD COLUMN version TEXT NOT NULL DEFAULT ''",
    );
  }

  if (!versionColumns.some((column) => column.name === "goal")) {
    db.exec(
      "ALTER TABLE plan_versions ADD COLUMN goal TEXT NOT NULL DEFAULT ''",
    );
  }

  return db;
}
