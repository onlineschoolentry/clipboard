import { create } from 'zustand';
import type { AppSettings } from '../../shared/types';

interface SettingsState {
  settings: AppSettings | null;
  load: () => Promise<void>;
  update: (patch: Partial<AppSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  load: async () => {
    const settings = await window.liquidClipboard.settings.get();
    set({ settings });
  },
  update: async (patch) => {
    const settings = await window.liquidClipboard.settings.update(patch);
    set({ settings });
  }
}));
