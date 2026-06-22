import { ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  title: string;
  trailing?: ReactNode;
}

export function TitleBar({ title, trailing }: Props) {
  return (
    <header className="titlebar">
      <strong>{title}</strong>
      <div className="titlebar-actions">
        {trailing}
        <button className="icon-button" title="닫기" onClick={() => window.liquidClipboard.window.hide()}>
          <X size={17} />
        </button>
      </div>
    </header>
  );
}
