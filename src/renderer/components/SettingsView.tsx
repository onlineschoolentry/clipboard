import { useEffect, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useSettingsStore } from '../store/settingsStore';

interface Props {
  onClose: () => void;
}

export function SettingsView({ onClose }: Props) {
  const { settings, load, update } = useSettingsStore();
  const [pattern, setPattern] = useState('');

  useEffect(() => {
    void load();
  }, [load]);

  if (!settings) return <div className="empty-state">불러오는 중</div>;

  return (
    <section className="settings-view">
      <div className="settings-head">
        <button className="icon-button" title="뒤로" onClick={onClose}>
          <ArrowLeft size={17} />
        </button>
        <strong>설정</strong>
      </div>

      <label className="field-row">
        <span>단축키</span>
        <input value={settings.shortcut} onChange={(event) => update({ shortcut: event.target.value })} />
      </label>

      <div className="shortcut-note">
        <span>빠른 캡처</span>
        <kbd>⌘⇧S</kbd>
        <small>영역을 선택하면 바로 클립보드에 복사됩니다.</small>
      </div>

      <label className="field-row">
        <span>히스토리</span>
        <input
          type="number"
          min={20}
          max={1000}
          value={settings.historyLimit}
          onChange={(event) => update({ historyLimit: Number(event.target.value) })}
        />
      </label>

      <label className="toggle-row">
        <span>로그인 시 실행</span>
        <input
          type="checkbox"
          checked={settings.launchAtLogin}
          onChange={(event) => update({ launchAtLogin: event.target.checked })}
        />
      </label>

      <div className="regex-box">
        <div className="regex-input">
          <input value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="민감정보 제외 정규식" />
          <button
            className="icon-button"
            title="추가"
            onClick={() => {
              if (!pattern.trim()) return;
              void update({ exclusionPatterns: [...settings.exclusionPatterns, pattern.trim()] });
              setPattern('');
            }}
          >
            <Plus size={16} />
          </button>
        </div>
        {settings.exclusionPatterns.map((item) => (
          <div className="regex-pill" key={item}>
            <code>{item}</code>
            <button
              title="삭제"
              onClick={() => update({ exclusionPatterns: settings.exclusionPatterns.filter((entry) => entry !== item) })}
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
