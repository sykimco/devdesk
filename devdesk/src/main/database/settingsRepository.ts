import type { DatabaseSync } from "node:sqlite";

/** 앱 전역 설정. 프로젝트와 무관한 값만 담는다. */
const DAILY_GOAL_KEY = "daily_goal_minutes";
const COLLAPSED_SECTIONS_KEY = "dashboard_collapsed_sections";

export const DEFAULT_DAILY_GOAL_MINUTES = 240;
export const MIN_DAILY_GOAL_MINUTES = 1;
export const MAX_DAILY_GOAL_MINUTES = 1440;

export class SettingsRepository {
  constructor(private readonly db: DatabaseSync) {}

  /** 저장된 값이 없거나 깨졌으면 기본값을 돌려준다. */
  getDailyGoalMinutes(): number {
    const row = this.db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .get(DAILY_GOAL_KEY) as unknown as { value: string } | undefined;

    if (!row) return DEFAULT_DAILY_GOAL_MINUTES;

    const parsed = Number(row.value);
    if (
      !Number.isInteger(parsed) ||
      parsed < MIN_DAILY_GOAL_MINUTES ||
      parsed > MAX_DAILY_GOAL_MINUTES
    ) {
      return DEFAULT_DAILY_GOAL_MINUTES;
    }
    return parsed;
  }

  /** 대시보드에서 접어 둔 섹션 이름들. 읽을 수 없으면 아무것도 접지 않은 것으로 본다. */
  getCollapsedSections(): string[] {
    const row = this.db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .get(COLLAPSED_SECTIONS_KEY) as unknown as { value: string } | undefined;
    if (!row) return [];
    try {
      const parsed: unknown = JSON.parse(row.value);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      return [];
    }
  }

  setCollapsedSections(sections: string[]): void {
    if (
      !Array.isArray(sections) ||
      sections.some((section) => typeof section !== "string")
    ) {
      throw new Error("섹션 목록이 올바르지 않습니다.");
    }
    this.db
      .prepare(
        `INSERT INTO app_settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      )
      .run(COLLAPSED_SECTIONS_KEY, JSON.stringify([...new Set(sections)]));
  }

  setDailyGoalMinutes(minutes: number): void {
    if (
      !Number.isInteger(minutes) ||
      minutes < MIN_DAILY_GOAL_MINUTES ||
      minutes > MAX_DAILY_GOAL_MINUTES
    ) {
      throw new Error("하루 목표는 1분부터 24시간까지 설정할 수 있습니다.");
    }

    this.db
      .prepare(
        `INSERT INTO app_settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      )
      .run(DAILY_GOAL_KEY, String(minutes));
  }
}
