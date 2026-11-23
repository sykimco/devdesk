import { app, BrowserWindow, ipcMain, dialog } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import { initDatabase } from "./database/db";
import { ProjectRepository } from "./database/projectRepository";
import {
  inspectGit,
  readGitDashboard,
  readGitFileDiff,
} from "./git/gitInspector";
import { analyzeProject } from "./project/projectAnalyzer";
import { analyzeCodeMap, readCodePreview } from "./project/codeMapAnalyzer";
import { PlanRepository } from "./database/planRepository";
import type { CreatePlanInput } from "../renderer/shared/types/plan";

if (started) {
  app.quit();
}

const createWindow = (): void => {
  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,

    show: false,
    backgroundColor: "#09090b",

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

void app.whenReady().then(() => {
  const db = initDatabase();

  const projectRepository = new ProjectRepository(db);
  const planRepository = new PlanRepository(db);

  ipcMain.handle("project:create", (_event, input) => {
    return projectRepository.createProject(input);
  });

  ipcMain.handle("project:list", () => {
    return projectRepository.findAllProjects();
  });

  ipcMain.handle("todo:list", (_event, projectId: string) => {
    return projectRepository.findTodos(projectId);
  });

  ipcMain.handle("todo:create", (_event, input) => {
    return projectRepository.createTodo(input);
  });

  ipcMain.handle(
    "todo:setDone",
    (_event, projectId: string, todoId: string, done: boolean) => {
      return projectRepository.setTodoDone(projectId, todoId, done);
    },
  );

  ipcMain.handle("plan:list", (_event, projectId: string) => {
    return planRepository.list(projectId);
  });

  ipcMain.handle("plan:create", (_event, input: CreatePlanInput) => {
    return planRepository.createPlan(input);
  });

  ipcMain.handle("dialog:select-folder", async () => {
    const result = await dialog.showOpenDialog({
      title: "프로젝트 폴더 선택",
      properties: ["openDirectory"],
    });

    if (result.canceled) {
      return null;
    }

    return result.filePaths[0] ?? null;
  });

  ipcMain.handle("project:analyze", async (_event, folderPath: string) => {
    return analyzeProject(folderPath);
  });

  ipcMain.handle("project:code-map", async (_event, folderPath: string) => {
    return analyzeCodeMap(folderPath);
  });

  ipcMain.handle(
    "project:code-preview",
    async (_event, folderPath: string, relativePath: string) => {
      return readCodePreview(folderPath, relativePath);
    },
  );

  ipcMain.handle("git:inspect", async (_event, folderPath: string) => {
    return inspectGit(folderPath);
  });

  ipcMain.handle("git:dashboard", async (_event, folderPath: string) => {
    return readGitDashboard(folderPath);
  });

  ipcMain.handle(
    "git:file-diff",
    async (_event, folderPath: string, filePath: string) => {
      return readGitFileDiff(folderPath, filePath);
    },
  );

  console.log("SQLite 및 IPC 초기화 완료");

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
