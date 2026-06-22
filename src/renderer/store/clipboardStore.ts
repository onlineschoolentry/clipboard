import { create } from 'zustand';
import type { ClipboardClip, ClipType } from '../../shared/types';

type ActiveTab = 'all' | ClipType;

interface ClipboardState {
  clips: ClipboardClip[];
  activeTab: ActiveTab;
  query: string;
  loading: boolean;
  setActiveTab: (tab: ActiveTab) => void;
  setQuery: (query: string) => void;
  load: () => Promise<void>;
  copy: (id: string) => Promise<void>;
  paste: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  pin: (id: string, pinned: boolean) => Promise<void>;
}

export const useClipboardStore = create<ClipboardState>((set, get) => ({
  clips: [],
  activeTab: 'all',
  query: '',
  loading: false,

  setActiveTab: (activeTab) => {
    set({ activeTab });
    void get().load();
  },

  setQuery: (query) => {
    set({ query });
    void get().load();
  },

  load: async () => {
    const { activeTab, query } = get();
    set({ loading: true });
    const clips = await window.liquidClipboard.clipboard.list({
      type: activeTab === 'all' ? undefined : activeTab,
      search: query || undefined
    });
    set({ clips, loading: false });
  },

  copy: async (id) => {
    await window.liquidClipboard.clipboard.copy(id);
    await get().load();
  },

  paste: async (id) => {
    await window.liquidClipboard.clipboard.paste(id);
    await get().load();
  },

  remove: async (id) => {
    await window.liquidClipboard.clipboard.delete(id);
    await get().load();
  },

  pin: async (id, pinned) => {
    await window.liquidClipboard.clipboard.pin(id, pinned);
    await get().load();
  }
}));
