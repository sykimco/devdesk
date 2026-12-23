import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

export interface CreateProjectInput {
  name: string;
  description?: string;
  projectPath: string;
  startDate?: string;
  targetDate?: string;
}

export const MAX_PINNED_PROJECTS = 3;

export type SetPinnedResult =
  { ok: true } | { ok: false; reason: "limit"; pinnedNames: string[] };

export interface ProjectRecord {
  id: string;
  name: string;
  description: string | null;
  projectPath: string;
  startDate: string | null;
  targetDate: string | null;
  status: "active" | "paused";
  pinnedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoInput {
  projectId: string;
  text: string;
  done?: boolean;
}

export interface TodoRecord {
  id: string;
  projectId: string;
  text: string;
  done: boolean;
  createdAt: string;
}

export class ProjectRepository {
  constructor(private readonly db: DatabaseSync) {}

  // 프로젝트 등록
  createProject(input: CreateProjectInput): string {
    const id = randomUUID();

    if (!input.name.trim() || !input.projectPath.trim()) {
      throw new Error("프로젝트 이름과 경로는 필수입니다.");
    }

    const stmt = this.db.prepare(`
      INSERT INTO projects (
        id,
        name,
        description,
        project_path,
        start_date,
        target_date
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.name.trim(),
      input.description?.trim() ?? null,
      input.projectPath.trim(),
      input.startDate || null,
      input.targetDate || null,
    );

    return id;
  }

  // 전체 프로젝트 조회
  findAllProjects(): ProjectRecord[] {
    const stmt = this.db.prepare(`
      SELECT
        id,
        name,
        description,
        project_path AS projectPath,
        start_date AS startDate,
        target_date AS targetDate,
        status,
        pinned_at AS pinnedAt,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM projects
      ORDER BY created_at DESC
    `);

    return stmt.all() as unknown as ProjectRecord[];
  }

  findProjectById(projectId: string): ProjectRecord | null {
    if (!projectId.trim()) throw new Error("프로젝트 ID가 필요합니다.");
    const stmt = this.db.prepare(`
      SELECT id, name, description, project_path AS projectPath,
             start_date AS startDate, target_date AS targetDate, status,
             pinned_at AS pinnedAt,
             created_at AS createdAt, updated_at AS updatedAt
      FROM projects WHERE id = ?
    `);
    return (
      (stmt.get(projectId) as unknown as ProjectRecord | undefined) ?? null
    );
  }

  setPinned(projectId: string, pinned: boolean): SetPinnedResult {
    if (!projectId.trim()) {
      throw new Error("프로젝트 ID가 필요합니다.");
    }

    const target = this.db
      .prepare("SELECT pinned_at FROM projects WHERE id = ?")
      .get(projectId) as unknown as { pinned_at: string | null } | undefined;

    if (!target) {
      throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
    }

    if (!pinned) {
      this.db
        .prepare("UPDATE projects SET pinned_at = NULL WHERE id = ?")
        .run(projectId);
      return { ok: true };
    }

    // 이미 고정된 프로젝트를 다시 고정해도 시각을 갱신하지 않는다.
    if (target.pinned_at) return { ok: true };

    const pinnedRows = this.db
      .prepare(
        "SELECT name FROM projects WHERE pinned_at IS NOT NULL ORDER BY pinned_at",
      )
      .all() as unknown as { name: string }[];

    if (pinnedRows.length >= MAX_PINNED_PROJECTS) {
      return {
        ok: false,
        reason: "limit",
        pinnedNames: pinnedRows.map((row) => row.name),
      };
    }

    this.db
      .prepare("UPDATE projects SET pinned_at = ? WHERE id = ?")
      .run(new Date().toISOString(), projectId);

    return { ok: true };
  }

  /**
   * 고정 한도가 찼을 때, 고정된 프로젝트 하나를 풀고 다른 하나를 고정한다.
   * 두 단계를 한 트랜잭션으로 묶어서, 풀기만 되고 고정은 실패해 고정이 하나 사라지는 일이 없게 한다.
   */
  swapPinned(unpinProjectId: string, pinProjectId: string): void {
    if (unpinProjectId === pinProjectId)
      throw new Error("같은 프로젝트끼리는 바꿀 수 없습니다.");
    const pinnedAt = (id: string) =>
      this.db.prepare("SELECT pinned_at FROM projects WHERE id = ?").get(id) as unknown as
        | { pinned_at: string | null }
        | undefined;
    const unpinTarget = pinnedAt(unpinProjectId);
    const pinTarget = pinnedAt(pinProjectId);
    if (!unpinTarget || !pinTarget) throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
    if (!unpinTarget.pinned_at) throw new Error("고정되지 않은 프로젝트는 풀 수 없습니다.");
    if (pinTarget.pinned_at) return;

    this.db.exec("BEGIN");
    try {
      this.db.prepare("UPDATE projects SET pinned_at = NULL WHERE id = ?").run(unpinProjectId);
      this.db
        .prepare("UPDATE projects SET pinned_at = ? WHERE id = ?")
        .run(new Date().toISOString(), pinProjectId);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  createTodo(input: CreateTodoInput): string {
    const projectId = input.projectId.trim();
    const text = input.text.trim();

    if (!projectId || !text) {
      throw new Error("프로젝트 ID와 TODO 내용은 필수입니다.");
    }

    const id = randomUUID();

    const stmt = this.db.prepare(`
      INSERT INTO todos (
        id,
        project_id,
        text,
        done
      )
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(id, projectId, text, input.done ? 1 : 0);

    return id;
  }

  findTodos(projectId: string): TodoRecord[] {
    if (!projectId.trim()) throw new Error("프로젝트 ID가 필요합니다.");
    const rows = this.db
      .prepare(
        `
      SELECT id, project_id AS projectId, text, done,
             created_at AS createdAt
      FROM todos
      WHERE project_id = ?
      ORDER BY created_at DESC, id DESC
    `,
      )
      .all(projectId) as unknown as Array<
      Omit<TodoRecord, "done"> & { done: number }
    >;
    return rows.map((row) => ({ ...row, done: row.done === 1 }));
  }

  setTodoDone(projectId: string, todoId: string, done: boolean): void {
    if (!projectId.trim() || !todoId.trim()) {
      throw new Error("프로젝트 ID와 TODO ID가 필요합니다.");
    }
    const result = this.db
      .prepare(
        `
      UPDATE todos SET done = ? WHERE id = ? AND project_id = ?
    `,
      )
      .run(done ? 1 : 0, todoId, projectId);
    if (result.changes === 0) throw new Error("TODO를 찾을 수 없습니다.");
  }

  updateTodoText(projectId: string, todoId: string, text: string): void {
    const nextText = text.trim();
    if (!projectId.trim() || !todoId.trim() || !nextText) {
      throw new Error("프로젝트 ID, TODO ID, 내용은 필수입니다.");
    }
    const result = this.db
      .prepare(
        `
      UPDATE todos SET text = ? WHERE id = ? AND project_id = ?
    `,
      )
      .run(nextText, todoId, projectId);
    if (result.changes === 0) throw new Error("TODO를 찾을 수 없습니다.");
  }

  deleteTodo(projectId: string, todoId: string): void {
    if (!projectId.trim() || !todoId.trim()) {
      throw new Error("프로젝트 ID와 TODO ID가 필요합니다.");
    }
    const result = this.db
      .prepare(
        `
      DELETE FROM todos WHERE id = ? AND project_id = ?
    `,
      )
      .run(todoId, projectId);
    if (result.changes === 0) throw new Error("TODO를 찾을 수 없습니다.");
  }
}
