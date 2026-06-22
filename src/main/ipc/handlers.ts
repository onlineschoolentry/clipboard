import { ipcMain } from 'electron';
import { ipcChannels } from './channels';
import { ClipboardRepository } from '../db/clipboardRepository';
import { SettingsService } from '../settings';
import { registerShortcuts } from '../shortcuts';
import { hideMainWindow, toggleMainWindow } from '../window';
import { writeClipToClipboard } from '../clipboardWatcher';
import { pasteClip } from '../paste';
import { startImageDrag } from '../dragOut';
import type { AppSettings, ClipType } from '../../shared/types';

export function registerIpcHandlers() {
  const repo = new ClipboardRepository();
  const settings = new SettingsService();
  ipcMain.handle(ipcChannels.clipboardList, (_event, query?: { type?: ClipType; search?: string }) => repo.list(query));
  ipcMain.handle(ipcChannels.clipboardCopy, (_event, id: string) => Boolean(writeClipToClipboard(id)));
  ipcMain.handle(ipcChannels.clipboardPaste, (_event, id: string) => pasteClip(id));
  ipcMain.handle(ipcChannels.clipboardDelete, (_event, id: string) => repo.delete(id));
  ipcMain.handle(ipcChannels.clipboardPin, (_event, id: string, pinned: boolean) => repo.setPinned(id, pinned));
  ipcMain.handle(ipcChannels.clipboardDragImage, (event, id: string) => startImageDrag(event, id));
  ipcMain.handle(ipcChannels.settingsGet, () => settings.get());
  ipcMain.handle(ipcChannels.settingsUpdate, (_event, patch: Partial<AppSettings>) => {
    const next = settings.update(patch);
    registerShortcuts();
    return next;
  });
  ipcMain.handle(ipcChannels.windowToggle, () => toggleMainWindow());
  ipcMain.handle(ipcChannels.windowHide, () => hideMainWindow());
  ipcMain.handle(ipcChannels.platformGet, () => process.platform);
}
