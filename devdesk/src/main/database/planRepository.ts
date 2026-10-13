import type { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import type {
  CreatePlanInput,
  PlanSnapshot,
} from '../../renderer/shared/types/plan';
import { version } from 'node:os';

interface PlanVersionRow {
  id: string;
  project_id: string;
  name: string;
  version: string;
  goal: string;
  target_date: string | null;
  sort_order: number;
}

interface PlanItemRow {
  id: string;
  project_id: string;
  version_id: string;
  name: string;
  description: string;
  status: 'planned' | 'in_progress' | 'completed';
  priority: 'high' | 'medium' | 'low';
  target_date: string | null;
  acceptance_criteria: string;
  sort_order: number;
}

export class PlanRepository {
  constructor(private readonly db:DatabaseSync){}

  list(projectId: string): PlanSnapshot {
  const versionStmt = this.db.prepare(`
      SELECT id, project_id, name, version, goal, target_date, sort_order
      FROM plan_versions
      WHERE project_id = ?
      ORDER BY sort_order, created_at, id
  `);

  const versionRows = versionStmt.all(projectId) as unknown as PlanVersionRow[];

  const itemRows = this.db.prepare(`
      SELECT id, project_id, version_id, name, description,
            status, priority, target_date, acceptance_criteria, sort_order
      FROM plan_items
      WHERE project_id = ?
      ORDER BY sort_order, created_at, id
  `).all(projectId) as unknown as PlanItemRow[];

  return {
    versions: versionRows.map((row) => ({
      id: row.id,
      projectId: row.project_id,
      name: row.name,
      version: row.version,
      goal: row.goal,
      targetDate: row.target_date,
      sortOrder: row.sort_order,
    })),
    items: itemRows.map((row) => ({
      id: row.id,
      projectId: row.project_id,
      versionId: row.version_id,
      name: row.name,
      description: row.description,
      status: row.status,
      priority: row.priority,
      targetDate: row.target_date,
      acceptanceCriteria: row.acceptance_criteria,
      sortOrder: row.sort_order,
    })),
  };
  }

  createPlan(input: CreatePlanInput): PlanSnapshot {
    const projectId = input.projectId.trim();
    
    if (!projectId) {
      throw new Error('프로젝트 ID가 필요합니다.');
    }

    if (input.milestones.length === 0 || input.items.length === 0) {
      throw new Error('마일스톤과 핵심 기능을 각각 하나 이상 입력하세요.');
    }

    const versionStmt = this.db.prepare(`
      INSERT INTO plan_versions(
        id, project_id, name, version, goal, target_date, sort_order
      )
      VALUES (?,?,?,?,?,?,?)
      `);

    const itemStmt = this.db.prepare(`
      INSERT INTO plan_items(
        id,project_id,version_id,name,description,sort_order
      )
      VALUES (?,?,?,?,?,?)
      `);

    const versionIdByClientId = new Map<string,string>();

    this.db.exec('BEGIN IMMEDIATE')

    try {
      for (const milestone of input.milestones) {
        const name = milestone.name.trim();
        const version = milestone.version.trim();
        const goal = milestone.goal.trim();

        if (!milestone.clientId || !name || !version || !goal) {
          throw new Error('마일스톤의 이름, 버전, 목표를 입력하세요.');
        }

        if (versionIdByClientId.has(milestone.clientId)) {
          throw new Error('중복된 마일스톤 ID가 있습니다.');
        }

        const versionId = randomUUID();

        versionStmt.run(
          versionId,
          projectId,
          name,
          version,
          goal,
          milestone.targetDate,
          milestone.sortOrder,
        );

        versionIdByClientId.set(milestone.clientId, versionId);
      }

      for (const item of input.items) {
        const name = item.name.trim();
        const versionId = versionIdByClientId.get(item.milestoneClientId);

        if (!name) {
          throw new Error('핵심 기능 이름을 입력하세요.');
        }

        if (!versionId) {
          throw new Error('핵심 기능의 마일스톤을 선택하세요.');
        }

        itemStmt.run(
          randomUUID(),
          projectId,
          versionId,
          name,
          item.description.trim(),
          item.sortOrder,
        );
      }

      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }

    return this.list(projectId);
    }
    

}