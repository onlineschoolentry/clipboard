import { app } from 'electron';
import { createMainWindow, showMainWindow } from './window';
import { setupTray } from './tray';
import { registerShortcuts, unregisterShortcuts } from './shortcuts';
import { registerIpcHandlers } from './ipc/handlers';
import { startClipboardWatcher, stopClipboardWatcher } from './clipboardWatcher';
import { registerImageProtocolHandler, registerImageProtocolScheme } from './imageProtocol';

registerImageProtocolScheme();

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

app.whenReady().then(() => {
  registerImageProtocolHandler();
  const window = createMainWindow();
  window.once('ready-to-show', () => showMainWindow());
  setupTray();
  registerIpcHandlers();
  registerShortcuts();
  startClipboardWatcher();
});

app.on('second-instance', () => {
  const { toggleMainWindow } = require('./window') as typeof import('./window');
  toggleMainWindow();
});

app.on('will-quit', () => {
  unregisterShortcuts();
  stopClipboardWatcher();
});

app.on('window-all-closed', () => {
  // Tray 앱은 명시적 종료 전까지 백그라운드 상주한다.
});
