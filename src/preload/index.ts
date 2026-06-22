import { contextBridge, ipcRenderer } from 'electron';
import { ipcChannels } from '../main/ipc/channels';
import type { AppSettings, ClipboardClip, ClipType, PlatformName } from '../shared/types';

const api = {
  clipboard: {
    list: (query?: { type?: ClipType; search?: string }) => ipcRenderer.invoke(ipcChannels.clipboardList, query) as Promise<ClipboardClip[]>,
    copy: (id: string) => ipcRenderer.invoke(ipcChannels.clipboardCopy, id) as Promise<boolean>,
    paste: (id: string) => ipcRenderer.invoke(ipcChannels.clipboardPaste, id) as Promise<boolean>,
    delete: (id: string) => ipcRenderer.invoke(ipcChannels.clipboardDelete, id) as Promise<boolean>,
    pin: (id: string, pinned: boolean) => ipcRenderer.invoke(ipcChannels.clipboardPin, id, pinned) as Promise<ClipboardClip | null>,
    dragImage: (id: string) => ipcRenderer.invoke(ipcChannels.clipboardDragImage, id) as Promise<boolean>,
    onUpdated: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on(ipcChannels.clipboardUpdated, listener);
      return () => ipcRenderer.off(ipcChannels.clipboardUpdated, listener);
    }
  },
  settings: {
    get: () => ipcRenderer.invoke(ipcChannels.settingsGet) as Promise<AppSettings>,
    update: (patch: Partial<AppSettings>) => ipcRenderer.invoke(ipcChannels.settingsUpdate, patch) as Promise<AppSettings>
  },
  window: {
    toggle: () => ipcRenderer.invoke(ipcChannels.windowToggle),
    hide: () => ipcRenderer.invoke(ipcChannels.windowHide),
    onShown: (callback: () => void) => {
      const listener = () => callback();
      ipcRenderer.on('window:shown', listener);
      return () => ipcRenderer.off('window:shown', listener);
    }
  },
  platform: {
    get: () => ipcRenderer.invoke(ipcChannels.platformGet) as Promise<PlatformName>
  }
};

contextBridge.exposeInMainWorld('liquidClipboard', api);

export type LiquidClipboardApi = typeof api;
