import type { DatabaseSync } from "node:sqlite";
import type { JsonReferenceRule } from "../../renderer/shared/types/dataMap";

type RuleRow = {
  id: string;
  source_file_id: string;
  source_field: string;
  target_file_id: string;
  target_field: string;
};

export class DataMapRuleRepository {
  constructor(private readonly db: DatabaseSync) {}

  list(projectId: string): JsonReferenceRule[] {
    const rows = this.db
      .prepare(
        `
      SELECT id, source_file_id, source_field, target_file_id, target_field
      FROM data_map_rules WHERE project_id = ? ORDER BY rowid
    `,
      )
      .all(projectId) as RuleRow[];
    return rows.map((row) => ({
      id: row.id,
      sourceFileId: row.source_file_id,
      sourceField: row.source_field,
      targetFileId: row.target_file_id,
      targetField: row.target_field,
    }));
  }

  save(projectId: string, rule: JsonReferenceRule): void {
    const exists = this.db
      .prepare("SELECT 1 FROM projects WHERE id = ?")
      .get(projectId);
    if (!exists) throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
    const owner = this.db
      .prepare("SELECT project_id FROM data_map_rules WHERE id = ?")
      .get(rule.id) as { project_id: string } | undefined;
    if (owner && owner.project_id !== projectId)
      throw new Error("다른 프로젝트의 규칙은 수정할 수 없습니다.");
    this.db
      .prepare(
        `
      INSERT INTO data_map_rules (id, project_id, source_file_id, source_field, target_file_id, target_field)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        source_file_id = excluded.source_file_id,
        source_field = excluded.source_field,
        target_file_id = excluded.target_file_id,
        target_field = excluded.target_field
    `,
      )
      .run(
        rule.id,
        projectId,
        rule.sourceFileId,
        rule.sourceField,
        rule.targetFileId,
        rule.targetField,
      );
  }

  delete(projectId: string, ruleId: string): void {
    this.db
      .prepare("DELETE FROM data_map_rules WHERE project_id = ? AND id = ?")
      .run(projectId, ruleId);
  }
}
