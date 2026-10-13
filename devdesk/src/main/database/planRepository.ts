import type { DatabaseSync } from 'node:sqlite';
import type {
  PlanSnapshot,
  CreatePlanVersionInput,
  UpdatePlanVersionInput,
  CreatePlanItemInput,
  UpdatePlanItemInput,
} from '../../renderer/shared/types/plan';

interface PlanVersionRow {
  id: string;
  project_id: string;
  name: string;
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
  const versionRows = this.db.prepare(`
      SELECT id, project_id, name, target_date, sort_order
      FROM plan_versions
      WHERE project_id = ?
      ORDER BY sort_order, created_at, id
  `).all(projectId) as unknown as PlanVersionRow[];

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
  // createVersion(input: CreatePlanVersionInput): string;
  // updateVersion(input: UpdatePlanVersionInput): void;
  // deleteVersion(projectId: string, versionId: string): void;

  // createItem(input: CreatePlanItemInput): string;
  // updateItem(input: UpdatePlanItemInput): void;
  // deleteItem(projectId: string, itemId: string): void;

}