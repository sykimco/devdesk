import { contextBridge, ipcRenderer } from 'electron';

import type {
  CreateProjectInput
} from '../main/database/projectRepository';

contextBridge.exposeInMainWorld('devdesk', {
    projects: {
        create: (input: CreateProjectInput) =>
            ipcRenderer.invoke('project:create',input),

        list: () =>
            ipcRenderer.invoke('project:list'),
    },

    dialogs: {
        selectFolder: (): Promise<string|null> =>
            ipcRenderer.invoke('dialog:select-folder'),
    },

    git: {
        inspect: (folderPath: string) =>
            ipcRenderer.invoke('git:inspect', folderPath),
},
});

