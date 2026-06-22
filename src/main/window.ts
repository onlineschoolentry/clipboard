import path from 'node:path';
import { BrowserWindow, screen } from 'electron';
import { applyDarwinMaterial } from './platform/darwin';
import { applyWindowsMaterial } from './platform/win32';

let mainWindow: BrowserWindow | null = null;

export function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 560,
    show: false,
    frame: false,
    transparent: process.platform !== 'win32',
    backgroundColor: process.platform === 'win32' ? '#111113' : '#00000000',
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    fullscreenable: false,
    hasShadow: true,
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 18, y: 18 },
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  if (process.platform === 'darwin') {
    applyDarwinMaterial(mainWindow);
  } else if (process.platform === 'win32') {
    applyWindowsMaterial(mainWindow);
  }

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('blur', () => {
    if (!mainWindow?.webContents.isDevToolsOpened()) hideMainWindow();
  });

  return mainWindow;
}

export function getMainWindow() {
  return mainWindow;
}

export function showMainWindow(anchor?: Electron.Rectangle) {
  if (!mainWindow) return;

  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const bounds = display.workArea;
  const size = mainWindow.getBounds();
  const x = anchor ? Math.round(anchor.x + anchor.width / 2 - size.width / 2) : Math.round(bounds.x + bounds.width - size.width - 24);
  const y = anchor ? Math.round(anchor.y + anchor.height + 8) : Math.round(bounds.y + 24);

  mainWindow.setPosition(Math.max(bounds.x + 8, Math.min(x, bounds.x + bounds.width - size.width - 8)), Math.max(bounds.y + 8, y), false);
  mainWindow.show();
  mainWindow.focus();
  mainWindow.webContents.send('window:shown');
}

export function hideMainWindow() {
  mainWindow?.hide();
}

export function toggleMainWindow(anchor?: Electron.Rectangle) {
  if (!mainWindow) return;
  if (mainWindow.isVisible()) hideMainWindow();
  else showMainWindow(anchor);
}
