/// <reference types="vite/client" />
import type {
  CreatePlanInput,
  CreatePlanItemInput,
  CreatePlanVersionInput,
  PlanSnapshot,
  UpdatePlanItemInput,
  UpdatePlanVersionInput,
} from "./renderer/shared/types/plan";

import type {
  CreateProjectInput,
  ProjectRecord,
  CreateTodoInput,
  TodoRecord,
} from "./main/database/projectRepository";
import type { GitDashboard, GitInfo } from "./renderer/shared/types/git";
import type { CodeMapSnapshot } from "./renderer/shared/types/codeMap";
import type {
  DailyWorkTime,
  TimeTrackerSnapshot,
} from "./renderer/shared/types/timeTracker";
import type {
  DataMapSnapshot,
  JsonReferenceRule,
} from "./renderer/shared/types/dataMap";

declare global {
  interface Window {
    devdesk: {
      timeTracker: {
        start: (projectId: string) => Promise<TimeTrackerSnapshot>;
        pause: (projectId: string) => Promise<TimeTrackerSnapshot>;
        snapshot: (projectId: string) => Promise<TimeTrackerSnapshot>;
        list: (projectId: string) => Promise<DailyWorkTime[]>;
        active: () => Promise<TimeTrackerSnapshot | null>;
      };
      projects: {
        create: (input: CreateProjectInput) => Promise<string>;
        list: () => Promise<ProjectRecord[]>;
        setDailyGoal: (projectId: string, minutes: number) => Promise<void>;
        analyze: (folderPath: string) => Promise<ProjectAnalysis>;
        codeMap: (folderPath: string) => Promise<CodeMapSnapshot>;
        codePreview: (
          folderPath: string,
          relativePath: string,
        ) => Promise<string>;
      };

      dialogs: {
        selectFolder: () => Promise<string | null>;
      };

      git: {
        inspect: (folderPath: string) => Promise<GitInfo>;
        dashboard: (folderPath: string) => Promise<GitDashboard>;
        fileDiff: (folderPath: string, filePath: string) => Promise<string>;
      };

      dataMap: {
        analyze: (projectId: string) => Promise<DataMapSnapshot>;
        saveRule: (projectId: string, rule: JsonReferenceRule) => Promise<void>;
        deleteRule: (projectId: string, ruleId: string) => Promise<void>;
      };

      todos: {
        list: (projectId: string) => Promise<TodoRecord[]>;
        create: (input: CreateTodoInput) => Promise<string>;
        setDone: (
          projectId: string,
          todoId: string,
          done: boolean,
        ) => Promise<void>;
        updateText: (
          projectId: string,
          todoId: string,
          text: string,
        ) => Promise<void>;
        delete: (projectId: string, todoId: string) => Promise<void>;
      };

      plans: {
        list: (projectId: string) => Promise<PlanSnapshot>;
        create: (input: CreatePlanInput) => Promise<PlanSnapshot>;

        createVersion: (input: CreatePlanVersionInput) => Promise<string>;
        updateVersion: (input: UpdatePlanVersionInput) => Promise<void>;
        updateVersions: (
          projectId: string,
          inputs: UpdatePlanVersionInput[],
        ) => Promise<void>;
        deleteVersions: (
          projectId: string,
          versionIds: string[],
        ) => Promise<void>;
        deleteVersion: (projectId: string, versionId: string) => Promise<void>;

        createItem: (input: CreatePlanItemInput) => Promise<string>;
        updateItem: (input: UpdatePlanItemInput) => Promise<void>;
        updateItems: (
          projectId: string,
          inputs: UpdatePlanItemInput[],
        ) => Promise<void>;
        deleteItems: (projectId: string, itemIds: string[]) => Promise<void>;
        deleteItem: (projectId: string, itemId: string) => Promise<void>;
      };
    };
  }
}

export {};
