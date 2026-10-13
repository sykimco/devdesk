/// <reference types="vite/client" />
import type {
  CreatePlanInput,
  CreatePlanItemInput,
  CreatePlanVersionInput,
  PlanSnapshot,
  UpdatePlanItemInput,
  UpdatePlanVersionInput,
} from './renderer/shared/types/plan';

import type {
  CreateProjectInput,
  ProjectRecord,
} from './main/database/projectRepository';

declare global {
  interface Window {
    devdesk: {
      projects: {
        create: (input: CreateProjectInput) => Promise<string>;
        list: () => Promise<ProjectRecord[]>;
        analyze: (folderPath: string) => Promise<ProjectAnalysis>;
      };

      dialogs: {
        selectFolder: () => Promise<string | null>;
      };

      git: {
        inspect: (folderPath: string) => Promise<GitInfo>;
        };

      plans: {
        list: (projectId: string) => Promise<PlanSnapshot>;
        create: (input: CreatePlanInput) => Promise<PlanSnapshot>;

        createVersion: (input: CreatePlanVersionInput) => Promise<string>;
        updateVersion: (input: UpdatePlanVersionInput) => Promise<void>;
        deleteVersion: (projectId: string, versionId: string) => Promise<void>;

        createItem: (input: CreatePlanItemInput) => Promise<string>;
        updateItem: (input: UpdatePlanItemInput) => Promise<void>;
        deleteItem: (projectId: string, itemId: string) => Promise<void>;
      };
    };
  }
}

export {};