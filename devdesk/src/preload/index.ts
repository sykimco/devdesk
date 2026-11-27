import { contextBridge, ipcRenderer } from "electron";

import type {
  CreateProjectInput,
  CreateTodoInput,
} from "../main/database/projectRepository";

import type {
  CreatePlanInput,
  CreatePlanVersionInput,
  CreatePlanItemInput,
  PlanSnapshot,
  UpdatePlanVersionInput,
  UpdatePlanItemInput,
} from "../renderer/shared/types/plan";

import type { JsonReferenceRule } from "../renderer/shared/types/dataMap";
import type {
  DailyWorkTime,
  TimeTrackerSnapshot,
} from "../renderer/shared/types/timeTracker";

contextBridge.exposeInMainWorld("devdesk", {
  timeTracker: {
    start: (projectId: string): Promise<TimeTrackerSnapshot> =>
      ipcRenderer.invoke("time-tracker:start", projectId),
    pause: (projectId: string): Promise<TimeTrackerSnapshot> =>
      ipcRenderer.invoke("time-tracker:pause", projectId),
    snapshot: (projectId: string): Promise<TimeTrackerSnapshot> =>
      ipcRenderer.invoke("time-tracker:snapshot", projectId),
    list: (projectId: string): Promise<DailyWorkTime[]> =>
      ipcRenderer.invoke("time-tracker:list", projectId),
    active: (): Promise<TimeTrackerSnapshot | null> =>
      ipcRenderer.invoke("time-tracker:active"),
  },
  projects: {
    create: (input: CreateProjectInput) =>
      ipcRenderer.invoke("project:create", input),

    list: () => ipcRenderer.invoke("project:list"),

    setDailyGoal: (projectId: string, minutes: number): Promise<void> =>
      ipcRenderer.invoke("project:set-daily-goal", projectId, minutes),

    analyze: (folderPath: string) =>
      ipcRenderer.invoke("project:analyze", folderPath),
    codeMap: (folderPath: string) =>
      ipcRenderer.invoke("project:code-map", folderPath),
    codePreview: (folderPath: string, relativePath: string) =>
      ipcRenderer.invoke("project:code-preview", folderPath, relativePath),
  },

  dialogs: {
    selectFolder: (): Promise<string | null> =>
      ipcRenderer.invoke("dialog:select-folder"),
  },

  git: {
    inspect: (folderPath: string) =>
      ipcRenderer.invoke("git:inspect", folderPath),
    dashboard: (folderPath: string) =>
      ipcRenderer.invoke("git:dashboard", folderPath),
    fileDiff: (folderPath: string, filePath: string) =>
      ipcRenderer.invoke("git:file-diff", folderPath, filePath),
  },

  dataMap: {
    analyze: (projectId: string) =>
      ipcRenderer.invoke("data-map:analyze", projectId),
    saveRule: (projectId: string, rule: JsonReferenceRule) =>
      ipcRenderer.invoke("data-map:save-rule", projectId, rule),
    deleteRule: (projectId: string, ruleId: string) =>
      ipcRenderer.invoke("data-map:delete-rule", projectId, ruleId),
  },

  todos: {
    list: (projectId: string) => ipcRenderer.invoke("todo:list", projectId),
    create: (input: CreateTodoInput) =>
      ipcRenderer.invoke("todo:create", input),
    setDone: (projectId: string, todoId: string, done: boolean) =>
      ipcRenderer.invoke("todo:setDone", projectId, todoId, done),
    updateText: (
      projectId: string,
      todoId: string,
      text: string,
    ): Promise<void> =>
      ipcRenderer.invoke("todo:updateText", projectId, todoId, text),
    delete: (projectId: string, todoId: string): Promise<void> =>
      ipcRenderer.invoke("todo:delete", projectId, todoId),
  },

  plans: {
    list: (projectId: string) => ipcRenderer.invoke("plan:list", projectId),

    create: (input: CreatePlanInput): Promise<PlanSnapshot> =>
      ipcRenderer.invoke("plan:create", input),

    createVersion: (input: CreatePlanVersionInput): Promise<string> =>
      ipcRenderer.invoke("plan:create-version", input),

    createItem: (input: CreatePlanItemInput): Promise<string> =>
      ipcRenderer.invoke("plan:create-item", input),

    updateVersion: (input: UpdatePlanVersionInput): Promise<void> =>
      ipcRenderer.invoke("plan:update-version", input),

    updateVersions: (
      projectId: string,
      inputs: UpdatePlanVersionInput[],
    ): Promise<void> =>
      ipcRenderer.invoke("plan:update-versions", projectId, inputs),

    deleteVersions: (projectId: string, versionIds: string[]): Promise<void> =>
      ipcRenderer.invoke("plan:delete-versions", projectId, versionIds),

    deleteVersion: (projectId: string, versionId: string): Promise<void> =>
      ipcRenderer.invoke("plan:delete-version", projectId, versionId),

    updateItem: (input: UpdatePlanItemInput): Promise<void> =>
      ipcRenderer.invoke("plan:update-item", input),

    updateItems: (
      projectId: string,
      inputs: UpdatePlanItemInput[],
    ): Promise<void> =>
      ipcRenderer.invoke("plan:update-items", projectId, inputs),

    deleteItems: (projectId: string, itemIds: string[]): Promise<void> =>
      ipcRenderer.invoke("plan:delete-items", projectId, itemIds),

    deleteItem: (projectId: string, itemId: string): Promise<void> =>
      ipcRenderer.invoke("plan:delete-item", projectId, itemId),
  },
});
