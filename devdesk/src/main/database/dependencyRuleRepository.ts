import type { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import type { DependencyRule } from "../../renderer/shared/types/codeMap";

export const MAX_RULE_PATTERN_LENGTH = 100;

/** 앞뒤 공백과 슬래시를 걷어낸다. "/controller/" 와 "controller" 는 같은 규칙이다. */
export function normalizeRulePattern(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}

/** Health 탭에서 사용자가 정한 아키텍처 규칙. 폴더 이름은 프로젝트마다 달라서 프로젝트별로 둔다. */
export class DependencyRuleRepository {
  constructor(private readonly db: DatabaseSync) {}

  list(projectId: string): DependencyRule[] {
    return this.db
      .prepare(
        `SELECT id, project_id AS projectId, from_pattern AS "from", to_pattern AS "to", created_at AS createdAt
         FROM dependency_rules WHERE project_id = ? ORDER BY created_at, id`,
      )
      .all(projectId) as unknown as DependencyRule[];
  }

  create(projectId: string, fromValue: unknown, toValue: unknown): DependencyRule {
    const from = normalizeRulePattern(fromValue);
    const to = normalizeRulePattern(toValue);
    if (!from || !to) throw new Error("규칙의 양쪽 경로를 모두 입력해 주세요.");
    if (from.length > MAX_RULE_PATTERN_LENGTH || to.length > MAX_RULE_PATTERN_LENGTH)
      throw new Error(`경로는 ${MAX_RULE_PATTERN_LENGTH}자까지 입력할 수 있습니다.`);
    if (from.toLowerCase() === to.toLowerCase())
      throw new Error("같은 경로끼리는 규칙을 만들 수 없습니다.");
    const duplicate = this.list(projectId).some(
      (rule) =>
        rule.from.toLowerCase() === from.toLowerCase() &&
        rule.to.toLowerCase() === to.toLowerCase(),
    );
    if (duplicate) throw new Error("이미 있는 규칙입니다.");

    const rule: DependencyRule = {
      id: randomUUID(),
      projectId,
      from,
      to,
      createdAt: new Date().toISOString(),
    };
    this.db
      .prepare(
        `INSERT INTO dependency_rules (id, project_id, from_pattern, to_pattern, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(rule.id, rule.projectId, rule.from, rule.to, rule.createdAt);
    return rule;
  }

  delete(projectId: string, ruleId: string): void {
    this.db
      .prepare("DELETE FROM dependency_rules WHERE id = ? AND project_id = ?")
      .run(ruleId, projectId);
  }
}
