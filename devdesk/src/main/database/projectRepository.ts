import type { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';

export interface CreateProjectInput {
  name: string;
  description?: string;
  projectPath: string;
  startDate?: string;
  targetDate?: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string | null;
  projectPath: string;
  startDate: string | null;
  targetDate: string | null;
  status: 'active' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export class ProjectRepository {
  constructor(private readonly db: DatabaseSync) {}

  // 프로젝트 등록
  createProject(input: CreateProjectInput): string {
    const id = randomUUID();

    if (!input.name.trim() || !input.projectPath.trim()) {
      throw new Error('프로젝트 이름과 경로는 필수입니다.');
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
      input.targetDate || null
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
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM projects
      ORDER BY created_at DESC
    `);

    return stmt.all() as unknown as ProjectRecord[];
  }
}