import { globalShortcut } from 'electron';
import { toggleMainWindow } from './window';
import { SettingsService } from './settings';

export function registerShortcuts() {
  const settings = new SettingsService();
  globalShortcut.unregisterAll();
  const { shortcut } = settings.get();
  const ok = globalShortcut.register(shortcut, () => toggleMainWindow());
  if (!ok) {
    const fallback = process.platform === 'darwin' ? 'Command+Option+V' : 'Control+Alt+V';
    globalShortcut.register(fallback, () => toggleMainWindow());
  }
}

export function unregisterShortcuts() {
  globalShortcut.unregisterAll();
}
