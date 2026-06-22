import { Search, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchField({ value, onChange }: Props) {
  return (
    <label className="search-field">
      <Search size={16} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="검색" autoFocus />
      {value && (
        <button className="clear-button" title="검색 초기화" onClick={() => onChange('')}>
          <X size={14} />
        </button>
      )}
    </label>
  );
}
