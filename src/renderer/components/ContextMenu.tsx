import { ClipboardCopy, Pin, PinOff, Trash2 } from 'lucide-react';
import type { ClipboardClip } from '../../shared/types';

interface Props {
  clip: ClipboardClip;
  x: number;
  y: number;
  onCopy: () => void;
  onDelete: () => void;
  onPin: () => void;
  onClose: () => void;
}

export function ContextMenu({ clip, x, y, onCopy, onDelete, onPin, onClose }: Props) {
  return (
    <div className="context-backdrop" onClick={onClose}>
      <menu className="context-menu" style={{ left: x, top: y }} onClick={(event) => event.stopPropagation()}>
        <button onClick={onCopy}>
          <ClipboardCopy size={15} />
          복사
        </button>
        <button onClick={onPin}>
          {clip.pinned ? <PinOff size={15} /> : <Pin size={15} />}
          {clip.pinned ? '핀 해제' : '핀 고정'}
        </button>
        <button disabled={clip.pinned} className="danger" onClick={onDelete}>
          <Trash2 size={15} />
          삭제
        </button>
      </menu>
    </div>
  );
}
