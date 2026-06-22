import type { ClipType } from '../../shared/types';
import type { LucideIcon } from 'lucide-react';

type TabValue = 'all' | ClipType;

interface Tab {
  value: TabValue;
  label: string;
  icon: LucideIcon;
}

interface Props {
  tabs: Tab[];
  value: TabValue;
  onChange: (value: TabValue) => void;
}

export function SegmentTabs({ tabs, value, onChange }: Props) {
  const index = tabs.findIndex((tab) => tab.value === value);

  return (
    <nav className="segment-tabs" style={{ '--active-index': index } as React.CSSProperties}>
      <span className="segment-indicator" />
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button key={tab.value} className={tab.value === value ? 'active' : ''} onClick={() => onChange(tab.value)}>
            <Icon size={15} />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
