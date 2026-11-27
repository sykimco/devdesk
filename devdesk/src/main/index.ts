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
import { analyzeDataMap } from "./project/dataMapAnalyzer";
import { DataMapRuleRepository } from "./database/dataMapRuleRepository";
import type { JsonReferenceRule } from "../renderer/shared/types/dataMap";
import { PlanRepository } from "./database/planRepository";
import { DailyWorkTimeRepository } from "./database/dailyWorkTimeRepository";
import { TimeTrackerService } from "./timeTracker/timeTrackerService";
import type {
  CreatePlanInput,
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
  const dataMapRuleRepository = new DataMapRuleRepository(db);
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

  ipcMain.handle("project:list", () => {
    return projectRepository.findAllProjects();
  });

  ipcMain.handle(
    "project:set-daily-goal",
    (_event, projectId: string, minutes: number) => {
      projectRepository.setDailyGoal(projectId, minutes);
    },
  );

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

  ipcMain.handle("plan:create", (_event, input: CreatePlanInput) => {
    return planRepository.createPlan(input);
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

  ipcMain.handle("data-map:analyze", async (_event, projectId: string) => {
    const project = projectRepository.findProjectById(projectId);
    if (!project) throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
    return analyzeDataMap(
      project.id,
      project.projectPath,
      dataMapRuleRepository.list(projectId),
    );
  });

  ipcMain.handle(
    "data-map:save-rule",
    async (_event, projectId: string, rule: JsonReferenceRule) => {
      const project = projectRepository.findProjectById(projectId);
      if (!project) throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
      if (
        !rule ||
        [
          rule.id,
          rule.sourceFileId,
          rule.sourceField,
          rule.targetFileId,
          rule.targetField,
        ].some(
          (value) =>
            typeof value !== "string" ||
            value.length === 0 ||
            value.length > 500,
        ) ||
        rule.sourceFileId.includes("..") ||
        rule.targetFileId.includes("..") ||
        rule.sourceFileId.includes("\\") ||
        rule.targetFileId.includes("\\") ||
        !rule.sourceField.startsWith("$") ||
        !rule.targetField.startsWith("$")
      ) {
        throw new Error("참조 규칙 입력값이 올바르지 않습니다.");
      }
      const snapshot = await analyzeDataMap(
        project.id,
        project.projectPath,
        dataMapRuleRepository.list(projectId),
      );
      const sourceMatches = snapshot.files.some(
        (file) =>
          new RegExp(
            `^${rule.sourceFileId
              .split("*")
              .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
              .join("[^/]*")}$`,
          ).test(file.id) &&
          file.fields.some((field) => field.path === rule.sourceField),
      );
      const target = snapshot.files.find(
        (file) => file.id === rule.targetFileId,
      );
      if (
        !sourceMatches ||
        !target?.fields.some((field) => field.path === rule.targetField)
      ) {
        throw new Error("파일 또는 필드 경로를 찾을 수 없습니다.");
      }
      dataMapRuleRepository.save(projectId, rule);
    },
  );

  ipcMain.handle(
    "data-map:delete-rule",
    (_event, projectId: string, ruleId: string) => {
      if (!projectRepository.findProjectById(projectId))
        throw new Error("등록된 프로젝트를 찾을 수 없습니다.");
      dataMapRuleRepository.delete(projectId, ruleId);
    },
  );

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
