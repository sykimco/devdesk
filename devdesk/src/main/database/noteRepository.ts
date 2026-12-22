import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

export type ProjectNote = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
};

export class NoteRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  list(projectId: string): ProjectNote[] {
    return this.db.prepare(
      `SELECT id, title, body, updated_at AS updatedAt FROM project_notes
       WHERE project_id = ? ORDER BY updated_at DESC, id`,
    ).all(projectId) as unknown as ProjectNote[];
  }

  save(projectId: string, id: string | null, title: string, body: string): ProjectNote {
    const note = { id: id ?? randomUUID(), title: title.trim(), body, updatedAt: new Date().toISOString() };
    if (id === null) {
      this.db.prepare(
        "INSERT INTO project_notes (id, project_id, title, body, updated_at) VALUES (?, ?, ?, ?, ?)",
      ).run(note.id, projectId, note.title, note.body, note.updatedAt);
    } else {
      const result = this.db.prepare(
        "UPDATE project_notes SET title = ?, body = ?, updated_at = ? WHERE id = ? AND project_id = ?",
      ).run(note.title, note.body, note.updatedAt, id, projectId);
      if (result.changes === 0) throw new Error("노트를 찾을 수 없습니다.");
    }
    return note;
  }

  delete(projectId: string, ids: string[]): void {
    this.db.prepare(
      "DELETE FROM project_notes WHERE project_id = ? AND id IN (SELECT value FROM json_each(?))",
    ).run(projectId, JSON.stringify(ids));
  }
}
