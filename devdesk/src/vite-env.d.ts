/// <reference types="vite/client" />
import type {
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
  SetPinnedResult,
} from "./main/database/projectRepository";
import type {
  GitInfo,
  GitOverview,
  GitStatus,
} from "./renderer/shared/types/git";
import type {
  CodeMapSnapshot,
  DependencyRule,
} from "./renderer/shared/types/codeMap";
import type {
  DailyWorkTime,
  TimeTrackerSnapshot,
} from "./renderer/shared/types/timeTracker";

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
        analyze: (folderPath: string) => Promise<ProjectAnalysis>;
        codeMap: (folderPath: string) => Promise<CodeMapSnapshot>;
        codePreview: (
          folderPath: string,
          relativePath: string,
        ) => Promise<string>;
        setPinned: (
          projectId: string,
          pinned: boolean,
        ) => Promise<SetPinnedResult>;
        swapPinned: (
          unpinProjectId: string,
          pinProjectId: string,
        ) => Promise<void>;
      };

      settings: {
        getDailyGoal: () => Promise<number>;
        setDailyGoal: (minutes: number) => Promise<void>;
        getCollapsedSections: () => Promise<string[]>;
        setCollapsedSections: (sections: string[]) => Promise<void>;
      };

      rules: {
        list: (projectId: string) => Promise<DependencyRule[]>;
        create: (
          projectId: string,
          from: string,
          to: string,
        ) => Promise<DependencyRule>;
        delete: (projectId: string, ruleId: string) => Promise<void>;
      };

      dialogs: {
        selectFolder: () => Promise<string | null>;
      };

      git: {
        inspect: (folderPath: string) => Promise<GitInfo>;
        overview: (folderPath: string) => Promise<GitOverview>;
        status: (folderPath: string) => Promise<GitStatus>;
        fileDiff: (folderPath: string, filePath: string) => Promise<string>;
      };

      notes: {
        list: (projectId: string) => Promise<import("./main/database/noteRepository").ProjectNote[]>;
        save: (projectId: string, id: string | null, title: string, body: string) =>
          Promise<import("./main/database/noteRepository").ProjectNote>;
        delete: (projectId: string, ids: string[]) => Promise<void>;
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
