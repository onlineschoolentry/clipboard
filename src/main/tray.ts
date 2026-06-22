import { Menu, Tray, app, nativeImage } from 'electron';
import { toggleMainWindow } from './window';

let tray: Tray | null = null;

function createTrayIcon() {
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAALUlEQVR4AWP4//8/AyUYTFhYGCjGgA0w1YJNMBpGNcBoGNWADcMmxKqBAQB7ZgQhV0lQ2AAAAABJRU5ErkJggg=='
  );
  icon.setTemplateImage(process.platform === 'darwin');
  return icon;
}

export function setupTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('Liquid Clipboard');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '클립보드 열기', click: () => toggleMainWindow(tray?.getBounds()) },
      { type: 'separator' },
      { label: '종료', click: () => app.quit() }
    ])
  );
  tray.on('click', () => toggleMainWindow(tray?.getBounds()));
  return tray;
}
