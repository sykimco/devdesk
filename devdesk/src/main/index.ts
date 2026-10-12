import { app, BrowserWindow,ipcMain } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { initDatabase } from './database/db';
import { ProjectRepository } from './database/projectRepository';

if (started) {
  app.quit();
}

const createWindow = (): void => {

  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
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

  ipcMain.handle('project:create',(_event,input) => {
    return projectRepository.createProject(input);
  });

  ipcMain.handle('project:list',()=> {
    return projectRepository.findAllProjects();
  })

  console.log('SQLite 및 IPC 초기화 완료');

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
