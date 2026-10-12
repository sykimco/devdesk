import { app } from 'electron';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

export function initDatabase() {
    const dbPath = path.join(
        app.getPath('userData'),
        'devdesk.sqlite'
    );

    const db = new DatabaseSync(dbPath);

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
        `);

    return db;
}