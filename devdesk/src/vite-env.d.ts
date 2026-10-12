/// <reference types="vite/client" />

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
    };
  }
}

export {};