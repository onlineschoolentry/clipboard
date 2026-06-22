import { useEffect, useMemo, useState } from 'react';
import { Clipboard, Image, List, Pin, Settings, type LucideIcon } from 'lucide-react';
import { useClipboardStore } from './store/clipboardStore';
import { useSettingsStore } from './store/settingsStore';
import { LiquidPanel } from './components/LiquidPanel';
import { TitleBar } from './components/TitleBar';
import { SegmentTabs } from './components/SegmentTabs';
import { SearchField } from './components/SearchField';
import { ClipboardList } from './components/ClipboardList';
import { SettingsView } from './components/SettingsView';
import type { ClipType } from '../shared/types';

const tabs: Array<{ value: 'all' | ClipType; label: string; icon: LucideIcon }> = [
  { value: 'all', label: '전체', icon: List },
  { value: 'text', label: '텍스트', icon: Clipboard },
  { value: 'image', label: '이미지', icon: Image }
];

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { clips, activeTab, query, setActiveTab, setQuery, load } = useClipboardStore();
  const { load: loadSettings } = useSettingsStore();

  useEffect(() => {
    loadSettings();
    load();
    void window.liquidClipboard.platform.get().then((platform) => {
      document.documentElement.dataset.platform = platform;
    });
    const offShown = window.liquidClipboard.window.onShown(() => load());
    const offUpdated = window.liquidClipboard.clipboard.onUpdated(() => load());
    return () => {
      offShown();
      offUpdated();
    };
  }, [load, loadSettings]);

  const pinnedCount = useMemo(() => clips.filter((clip) => clip.pinned).length, [clips]);

  return (
    <LiquidPanel>
      <TitleBar
        title="Clipboard"
        trailing={
          <>
            {pinnedCount > 0 && (
              <span className="pin-count">
                <Pin size={12} />
                {pinnedCount}
              </span>
            )}
            <button className="icon-button" title="설정" onClick={() => setSettingsOpen((value) => !value)}>
              <Settings size={17} />
            </button>
          </>
        }
      />

      {settingsOpen ? (
        <SettingsView onClose={() => setSettingsOpen(false)} />
      ) : (
        <>
          <SearchField value={query} onChange={setQuery} />
          <SegmentTabs tabs={tabs} value={activeTab} onChange={setActiveTab} />
          <ClipboardList />
        </>
      )}
    </LiquidPanel>
  );
}
