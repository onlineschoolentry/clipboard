import { Image, Pin } from 'lucide-react';
import { useMouseHighlight } from '../hooks/useMouseHighlight';
import type { ClipboardClip } from '../../shared/types';

interface Props {
  clip: ClipboardClip;
  onPaste: () => void;
  onMenu: (menu: { clip: ClipboardClip; x: number; y: number }) => void;
}

function fileSrc(path: string | null) {
  if (!path) return '';
  return `clip-image://local/${encodeURIComponent(path)}`;
}

export function ImageClipCard({ clip, onPaste, onMenu }: Props) {
  const onMouseMove = useMouseHighlight();

  return (
    <article
      className="clip-card image-card"
      draggable
      onMouseMove={onMouseMove}
      onClick={onPaste}
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu({ clip, x: event.clientX, y: event.clientY });
      }}
      onDragStart={(event) => {
        event.preventDefault();
        void window.liquidClipboard.clipboard.dragImage(clip.id);
      }}
    >
      {clip.imagePath ? <img src={fileSrc(clip.imagePath)} alt="" draggable={false} /> : <Image size={24} />}
      <div className="image-meta">
        <span>{new Date(clip.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        {clip.pinned && <Pin size={13} />}
      </div>
    </article>
  );
}
