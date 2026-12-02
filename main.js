const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 360,
    height: 520,
    minWidth: 280,
    minHeight: 220,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Stay above normal windows (including most full-window apps).
  win.setAlwaysOnTop(true, 'floating');

  // Windows can drop the topmost flag after minimize/restore — re-apply it.
  win.on('restore', () => win.setAlwaysOnTop(true, 'floating'));
  win.on('show', () => win.setAlwaysOnTop(true, 'floating'));

  win.loadFile('index.html');
}

ipcMain.on('window:minimize', () => win && win.minimize());
ipcMain.on('window:close', () => win && win.close());

app.whenReady().then(createWindow);

app.on('window-all-closed', () => app.quit());
