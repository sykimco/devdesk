import { app, BrowserWindow, ipcMain, dialog, Menu } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import { initDatabase } from "./database/db";
import { NoteRepository } from "./database/noteRepository";
import { ProjectRepository } from "./database/projectRepository";
import { SettingsRepository } from "./database/settingsRepository";
import { DependencyRuleRepository } from "./database/dependencyRuleRepository";
import {
  inspectGit,
  readGitOverview, 
  readGitStatus,
  readGitFileDiff,
} from "./git/gitInspector";
import { analyzeProject } from "./project/projectAnalyzer";
import { analyzeCodeMap, readCodePreview } from "./project/codeMapAnalyzer";
import { PlanRepository } from "./database/planRepository";
import { DailyWorkTimeRepository } from "./database/dailyWorkTimeRepository";
import { TimeTrackerService } from "./timeTracker/timeTrackerService";
import type { SetPinnedResult } from "./database/projectRepository";
import type {
  CreatePlanVersionInput,
  CreatePlanItemInput,
  UpdatePlanVersionInput,
  UpdatePlanItemInput,
} from "../renderer/shared/types/plan";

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
    mainWindow.webContents.openDevTools({ mode: "right" });
  } else {
    void mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

void app.whenReady().then(() => {
  if (!MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    Menu.setApplicationMenu(null);
  }

  const db = initDatabase();
  const notes = new NoteRepository(db);

  const projectRepository = new ProjectRepository(db);
  const settingsRepository = new SettingsRepository(db);
  const dependencyRuleRepository = new DependencyRuleRepository(db);
  const planRepository = new PlanRepository(db);
  const timeTracker = new TimeTrackerService(new DailyWorkTimeRepository(db));

  const requireProject = (projectId: string) => {
    if (
      typeof projectId !== "string" ||
      !projectRepository.findProjectById(projectId)
    ) {
      throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
    }
  };

  ipcMain.handle("time-tracker:start", (_event, projectId: string) => {
    requireProject(projectId);
    return timeTracker.start(projectId);
  });
  ipcMain.handle("time-tracker:pause", (_event, projectId: string) => {
    requireProject(projectId);
    return timeTracker.pause(projectId);
  });
  ipcMain.handle("time-tracker:snapshot", (_event, projectId: string) => {
    requireProject(projectId);
    return timeTracker.snapshot(projectId);
  });
  ipcMain.handle("time-tracker:list", (_event, projectId: string) => {
    requireProject(projectId);
    return timeTracker.list(projectId);
  });
  ipcMain.handle("time-tracker:active", () => {
    const projectId = timeTracker.activeProjectId();
    return projectId ? timeTracker.snapshot(projectId) : null;
  });

  const saveInterval = setInterval(() => {
    try {
      timeTracker.flush();
    } catch (error) {
      console.error("작업 시간 자동 저장 실패:", error);
    }
  }, 60_000);
  app.on("before-quit", () => {
    clearInterval(saveInterval);
    timeTracker.flush();
  });

  ipcMain.handle("project:create", (_event, input) => {
    return projectRepository.createProject(input);
  });

  ipcMain.handle("settings:get-daily-goal", (): number => {
    return settingsRepository.getDailyGoalMinutes();
  });

  ipcMain.handle("settings:set-daily-goal", (_event, minutes: number): void => {
    settingsRepository.setDailyGoalMinutes(minutes);
  });

  ipcMain.handle("rules:list", (_event, projectId: string) => {
    requireProject(projectId);
    return dependencyRuleRepository.list(projectId);
  });

  ipcMain.handle(
    "rules:create",
    (_event, projectId: string, from: unknown, to: unknown) => {
      requireProject(projectId);
      return dependencyRuleRepository.create(projectId, from, to);
    },
  );

  ipcMain.handle("rules:delete", (_event, projectId: string, ruleId: string) => {
    requireProject(projectId);
    if (typeof ruleId !== "string") throw new Error("규칙을 찾을 수 없습니다.");
    dependencyRuleRepository.delete(projectId, ruleId);
  });

  ipcMain.handle("settings:get-collapsed-sections", (): string[] => {
    return settingsRepository.getCollapsedSections();
  });

  ipcMain.handle(
    "settings:set-collapsed-sections",
    (_event, sections: string[]): void => {
      settingsRepository.setCollapsedSections(sections);
    },
  );

  ipcMain.handle("project:list", () => {
    return projectRepository.findAllProjects();
  });

  ipcMain.handle(
    "project:set-pinned",
    (_event, projectId: string, pinned: boolean): SetPinnedResult => {
      requireProject(projectId);
      if (typeof pinned !== "boolean") {
        throw new Error("고정 값이 올바르지 않습니다.");
      }
      return projectRepository.setPinned(projectId, pinned);
    },
  );

  ipcMain.handle(
    "project:swap-pinned",
    (_event, unpinProjectId: string, pinProjectId: string): void => {
      requireProject(unpinProjectId);
      requireProject(pinProjectId);
      projectRepository.swapPinned(unpinProjectId, pinProjectId);
    },
  );

  ipcMain.handle("notes:list", (_event, projectId: string) => {
    requireProject(projectId);
    return notes.list(projectId);
  });

  ipcMain.handle("notes:save", (_event, projectId: string, id: unknown, title: unknown, body: unknown) => {
    requireProject(projectId);
    if (
      (id !== null && typeof id !== "string") ||
      typeof title !== "string" ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      throw new Error("노트 내용을 입력하세요.");
    }
    return notes.save(projectId, id, title, body);
  });

  ipcMain.handle("notes:delete", (_event, projectId: string, ids: unknown) => {
    requireProject(projectId);
    if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string" || !id.trim())) {
      throw new Error("삭제할 노트를 선택하세요.");
    }
    notes.delete(projectId, ids);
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

  ipcMain.handle(
    "todo:updateText",
    (_event, projectId: string, todoId: string, text: string) => {
      return projectRepository.updateTodoText(projectId, todoId, text);
    },
  );

  ipcMain.handle("todo:delete", (_event, projectId: string, todoId: string) => {
    return projectRepository.deleteTodo(projectId, todoId);
  });

  ipcMain.handle("plan:list", (_event, projectId: string) => {
    return planRepository.list(projectId);
  });

  ipcMain.handle(
    "plan:create-version",
    (_event, input: CreatePlanVersionInput) => {
      return planRepository.createVersion(input);
    },
  );

  ipcMain.handle("plan:create-item", (_event, input: CreatePlanItemInput) => {
    return planRepository.createItem(input);
  });

  ipcMain.handle(
    "plan:update-version",
    (_event, input: UpdatePlanVersionInput) => {
      planRepository.updateVersion(input);
    },
  );

  ipcMain.handle(
    "plan:update-versions",
    (_event, projectId: string, inputs: UpdatePlanVersionInput[]) => {
      planRepository.updateVersions(projectId, inputs);
    },
  );

  ipcMain.handle(
    "plan:delete-versions",
    (_event, projectId: string, versionIds: string[]) => {
      planRepository.deleteVersions(projectId, versionIds);
    },
  );

  ipcMain.handle(
    "plan:delete-version",
    (_event, projectId: string, versionId: string) => {
      planRepository.deleteVersion(projectId, versionId);
    },
  );

  ipcMain.handle("plan:update-item", (_event, input: UpdatePlanItemInput) => {
    planRepository.updateItem(input);
  });

  ipcMain.handle(
    "plan:update-items",
    (_event, projectId: string, inputs: UpdatePlanItemInput[]) => {
      planRepository.updateItems(projectId, inputs);
    },
  );

  ipcMain.handle(
    "plan:delete-items",
    (_event, projectId: string, itemIds: string[]) => {
      planRepository.deleteItems(projectId, itemIds);
    },
  );

  ipcMain.handle(
    "plan:delete-item",
    (_event, projectId: string, itemId: string) => {
      planRepository.deleteItem(projectId, itemId);
    },
  );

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

  ipcMain.handle("git:overview", async (_event, folderPath: string) => {
  return readGitOverview(folderPath);
  });

  ipcMain.handle("git:status", async (_event, folderPath: string) => {
    return readGitStatus(folderPath);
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
