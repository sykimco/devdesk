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
    }
})