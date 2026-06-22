import { FileText, Link2, Pin } from 'lucide-react';
import { useMouseHighlight } from '../hooks/useMouseHighlight';
import type { ClipboardClip } from '../../shared/types';

interface Props {
  clip: ClipboardClip;
  onPaste: () => void;
  onMenu: (menu: { clip: ClipboardClip; x: number; y: number }) => void;
}

export function TextClipCard({ clip, onPaste, onMenu }: Props) {
  const onMouseMove = useMouseHighlight();
  const Icon = clip.type === 'url' ? Link2 : FileText;

  return (
    <article
      className="clip-card text-card"
      draggable
      onMouseMove={onMouseMove}
      onClick={onPaste}
      onContextMenu={(event) => {
        event.preventDefault();
        onMenu({ clip, x: event.clientX, y: event.clientY });
      }}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'copy';
        event.dataTransfer.setData('text/plain', clip.content ?? clip.preview);
      }}
    >
      <span className="clip-icon">
        <Icon size={17} />
      </span>
      <div className="clip-copy">
        <p>{clip.preview}</p>
        <time>{new Date(clip.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
      </div>
      {clip.pinned && <Pin className="pinned" size={14} />}
    </article>
  );
}
