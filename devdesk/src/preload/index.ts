import { contextBridge, ipcRenderer } from 'electron';

import type {
  CreateProjectInput,
} from '../main/database/projectRepository';

import type {
  CreatePlanInput,
  PlanSnapshot,
} from '../renderer/shared/types/plan';

contextBridge.exposeInMainWorld('devdesk', {
    projects: {
        create: (input: CreateProjectInput) =>
            ipcRenderer.invoke('project:create',input),

        list: () =>
            ipcRenderer.invoke('project:list'),

        analyze: (folderPath: string) =>
            ipcRenderer.invoke('project:analyze',folderPath),
    },

    dialogs: {
        selectFolder: (): Promise<string|null> =>
            ipcRenderer.invoke('dialog:select-folder'),
    },

    git: {
        inspect: (folderPath: string) =>
            ipcRenderer.invoke('git:inspect', folderPath),
    },
    
    plans: {
        list: (projectId: string) =>
            ipcRenderer.invoke('plan:list',projectId),

        create: (input: CreatePlanInput): Promise<PlanSnapshot> =>
            ipcRenderer.invoke('plan:create',input),
    },
});

