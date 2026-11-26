import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import type {
  CreatePlanInput,
  CreatePlanVersionInput,
  CreatePlanItemInput,
  PlanSnapshot,
  UpdatePlanVersionInput,
  UpdatePlanItemInput,
} from "../../renderer/shared/types/plan";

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
  status: "planned" | "in_progress" | "completed";
  priority: "high" | "medium" | "low";
  target_date: string | null;
  acceptance_criteria: string;
  sort_order: number;
}

export class PlanRepository {
  constructor(private readonly db: DatabaseSync) {}

  createVersion(input: CreatePlanVersionInput): string {
    const projectId = input.projectId.trim();
    const name = input.name.trim();
    const version = input.version.trim();
    const goal = input.goal.trim();
    if (!projectId || !name || !version || !goal) {
      throw new Error("마일스톤의 이름, 버전, 목표를 입력하세요.");
    }
    const id = randomUUID();
    this.db
      .prepare(
        `
      INSERT INTO plan_versions
        (id, project_id, name, version, goal, target_date, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        id,
        projectId,
        name,
        version,
        goal,
        input.targetDate,
        input.sortOrder,
      );
    return id;
  }

  createItem(input: CreatePlanItemInput): string {
    const projectId = input.projectId.trim();
    const versionId = input.versionId.trim();
    const name = input.name.trim();
    if (!projectId || !versionId || !name) {
      throw new Error("핵심 기능 이름과 마일스톤을 입력하세요.");
    }
    if (
      !["planned", "in_progress", "completed"].includes(input.status) ||
      !["high", "medium", "low"].includes(input.priority)
    ) {
      throw new Error("상태 또는 우선순위 값이 올바르지 않습니다.");
    }
    const version = this.db
      .prepare(
        `
      SELECT id FROM plan_versions WHERE id = ? AND project_id = ?
    `,
      )
      .get(versionId, projectId);
    if (!version) throw new Error("이 프로젝트의 마일스톤을 선택하세요.");

    const id = randomUUID();
    this.db
      .prepare(
        `
      INSERT INTO plan_items
        (id, project_id, version_id, name, description, status, priority,
         target_date, acceptance_criteria, sort_order, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        id,
        projectId,
        versionId,
        name,
        input.description.trim(),
        input.status,
        input.priority,
        input.targetDate,
        input.acceptanceCriteria.trim(),
        input.sortOrder,
        input.status === "completed" ? new Date().toISOString() : null,
      );
    return id;
  }

  updateVersion(input: UpdatePlanVersionInput): void {
    const projectId = input.projectId.trim();
    const id = input.id.trim();
    const name = input.name.trim();
    const version = input.version.trim();
    const goal = input.goal.trim();

    if (!projectId || !id || !name || !version || !goal) {
      throw new Error("마일스톤 필수 항목을 입력하세요.");
    }

    const result = this.db
      .prepare(
        `
      UPDATE plan_versions
      SET name = ?,
          version = ?,
          goal = ?,
          target_date = ?,
          sort_order = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND project_id = ?
    `,
      )
      .run(
        name,
        version,
        goal,
        input.targetDate,
        input.sortOrder,
        id,
        projectId,
      );

    if (result.changes === 0) {
      throw new Error("수정할 마일스톤을 찾을 수 없습니다.");
    }
  }

  updateVersions(projectId: string, inputs: UpdatePlanVersionInput[]): void {
    if (
      !projectId.trim() ||
      inputs.length === 0 ||
      inputs.some((input) => input.projectId !== projectId) ||
      new Set(inputs.map((input) => input.id)).size !== inputs.length
    ) {
      throw new Error("수정할 마일스톤 목록이 올바르지 않습니다.");
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      for (const input of inputs) this.updateVersion(input);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  deleteVersions(projectId: string, versionIds: string[]): void {
    if (
      !projectId.trim() ||
      versionIds.length === 0 ||
      versionIds.some((id) => !id.trim()) ||
      new Set(versionIds).size !== versionIds.length
    ) {
      throw new Error("삭제할 마일스톤을 선택하세요.");
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const deleteStmt = this.db.prepare(
        "DELETE FROM plan_versions WHERE id = ? AND project_id = ?",
      );
      for (const id of versionIds) {
        if (deleteStmt.run(id, projectId).changes === 0) {
          throw new Error("이 프로젝트에 없는 마일스톤이 포함되어 있습니다.");
        }
      }
      const remaining = this.db
        .prepare(
          `
        SELECT id FROM plan_versions WHERE project_id = ?
        ORDER BY sort_order, created_at, id
      `,
        )
        .all(projectId) as unknown as { id: string }[];
      const reorder = this.db.prepare(
        "UPDATE plan_versions SET sort_order = ? WHERE id = ? AND project_id = ?",
      );
      remaining.forEach((row, index) => reorder.run(index, row.id, projectId));
      this.reorderItems(projectId);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  deleteVersion(projectId: string, versionId: string): void {
    this.deleteVersions(projectId, [versionId]);
  }

  updateItem(input: UpdatePlanItemInput): void {
    const projectId = input.projectId.trim();
    const id = input.id.trim();
    const name = input.name.trim();

    if (!projectId || !id || !name || !input.versionId.trim()) {
      throw new Error("핵심 기능 이름과 마일스톤을 확인하세요.");
    }

    if (
      !["planned", "in_progress", "completed"].includes(input.status) ||
      !["high", "medium", "low"].includes(input.priority)
    ) {
      throw new Error("상태 또는 우선순위 값이 올바르지 않습니다.");
    }

    // 다른 프로젝트의 마일스톤에 연결하지 못하도록 확인
    const targetVersion = this.db
      .prepare(
        `
      SELECT id FROM plan_versions
      WHERE id = ? AND project_id = ?
    `,
      )
      .get(input.versionId, projectId);

    if (!targetVersion) {
      throw new Error("대상 마일스톤을 찾을 수 없습니다.");
    }

    const result = this.db
      .prepare(
        `
      UPDATE plan_items
      SET version_id = ?,
          name = ?,
          description = ?,
          status = ?,
          priority = ?,
          target_date = ?,
          acceptance_criteria = ?,
          sort_order = ?,
          completed_at = CASE
            WHEN ? = 'completed'
            THEN COALESCE(completed_at, CURRENT_TIMESTAMP)
            ELSE NULL
          END,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND project_id = ?
    `,
      )
      .run(
        input.versionId,
        name,
        input.description.trim(),
        input.status,
        input.priority,
        input.targetDate,
        input.acceptanceCriteria.trim(),
        input.sortOrder,
        input.status,
        id,
        projectId,
      );

    if (result.changes === 0) {
      throw new Error("수정할 핵심 기능을 찾을 수 없습니다.");
    }
  }

  updateItems(projectId: string, inputs: UpdatePlanItemInput[]): void {
    if (
      !projectId.trim() ||
      inputs.length === 0 ||
      inputs.some((input) => input.projectId !== projectId) ||
      new Set(inputs.map((input) => input.id)).size !== inputs.length
    ) {
      throw new Error("수정할 핵심 기능 목록이 올바르지 않습니다.");
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      for (const input of inputs) this.updateItem(input);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  deleteItems(projectId: string, itemIds: string[]): void {
    if (
      !projectId.trim() ||
      itemIds.length === 0 ||
      itemIds.some((id) => !id.trim()) ||
      new Set(itemIds).size !== itemIds.length
    ) {
      throw new Error("삭제할 핵심 기능을 선택하세요.");
    }
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const deleteStmt = this.db.prepare(
        "DELETE FROM plan_items WHERE id = ? AND project_id = ?",
      );
      for (const id of itemIds) {
        if (deleteStmt.run(id, projectId).changes === 0) {
          throw new Error("이 프로젝트에 없는 핵심 기능이 포함되어 있습니다.");
        }
      }
      this.reorderItems(projectId);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  deleteItem(projectId: string, itemId: string): void {
    this.deleteItems(projectId, [itemId]);
  }

  private reorderItems(projectId: string): void {
    const remaining = this.db
      .prepare(
        `
      SELECT id FROM plan_items WHERE project_id = ?
      ORDER BY sort_order, created_at, id
    `,
      )
      .all(projectId) as unknown as { id: string }[];
    const reorder = this.db.prepare(
      "UPDATE plan_items SET sort_order = ? WHERE id = ? AND project_id = ?",
    );
    remaining.forEach((row, index) => reorder.run(index, row.id, projectId));
  }

  list(projectId: string): PlanSnapshot {
    const versionStmt = this.db.prepare(`
      SELECT id, project_id, name, version, goal, target_date, sort_order
      FROM plan_versions
      WHERE project_id = ?
      ORDER BY sort_order, created_at, id
  `);

    const versionRows = versionStmt.all(
      projectId,
    ) as unknown as PlanVersionRow[];

    const itemRows = this.db
      .prepare(
        `
      SELECT id, project_id, version_id, name, description,
            status, priority, target_date, acceptance_criteria, sort_order
      FROM plan_items
      WHERE project_id = ?
      ORDER BY sort_order, created_at, id
  `,
      )
      .all(projectId) as unknown as PlanItemRow[];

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
      throw new Error("프로젝트 ID가 필요합니다.");
    }

    if (input.milestones.length === 0 || input.items.length === 0) {
      throw new Error("마일스톤과 핵심 기능을 각각 하나 이상 입력하세요.");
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

    const versionIdByClientId = new Map<string, string>();

    this.db.exec("BEGIN IMMEDIATE");

    try {
      for (const milestone of input.milestones) {
        const name = milestone.name.trim();
        const version = milestone.version.trim();
        const goal = milestone.goal.trim();

        if (!milestone.clientId || !name || !version || !goal) {
          throw new Error("마일스톤의 이름, 버전, 목표를 입력하세요.");
        }

        if (versionIdByClientId.has(milestone.clientId)) {
          throw new Error("중복된 마일스톤 ID가 있습니다.");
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
          throw new Error("핵심 기능 이름을 입력하세요.");
        }

        if (!versionId) {
          throw new Error("핵심 기능의 마일스톤을 선택하세요.");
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

      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }

    return this.list(projectId);
  }
}
