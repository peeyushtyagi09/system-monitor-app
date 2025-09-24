const { app, BrowserWindow, ipcMain, Notification} = require("electron");
const path = require("path");
// const { spawn } = require("child_process"); 

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,   // must be true
      nodeIntegration: false,   // must be false
    }
  });

  const isDev = !app.isPackaged;

  if (isDev) {
    // Load Vite dev server inside Electron window
    win.loadURL("http://localhost:5173");
  } else {
    // Load built files
    win.loadFile(path.join(__dirname, "../frontend/dist/index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  ipcMain.on("show-notification", (_, { title, body }) => {
    new Notification({ title, body }).show();
  });
});
// Quit when all windows are closed
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
