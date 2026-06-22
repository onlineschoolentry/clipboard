import { useMemo, useState } from 'react';
import { useClipboardStore } from '../store/clipboardStore';
import { TextClipCard } from './TextClipCard';
import { ImageClipCard } from './ImageClipCard';
import { ContextMenu } from './ContextMenu';
import type { ClipboardClip } from '../../shared/types';

export function ClipboardList() {
  const { clips, loading, copy, paste, remove, pin } = useClipboardStore();
  const [menu, setMenu] = useState<{ clip: ClipboardClip; x: number; y: number } | null>(null);

  const hasImageMode = useMemo(() => clips.some((clip) => clip.type === 'image'), [clips]);

  return (
    <section className={`clip-scroll ${hasImageMode ? 'has-images' : ''}`}>
      {loading && clips.length === 0 && <div className="empty-state">불러오는 중</div>}
      {!loading && clips.length === 0 && <div className="empty-state">클립 없음</div>}

      <div className={hasImageMode ? 'clip-grid' : 'clip-stack'}>
        {clips.map((clip) =>
          clip.type === 'image' ? (
            <ImageClipCard key={clip.id} clip={clip} onPaste={() => paste(clip.id)} onMenu={setMenu} />
          ) : (
            <TextClipCard key={clip.id} clip={clip} onPaste={() => paste(clip.id)} onMenu={setMenu} />
          )
        )}
      </div>

      {menu && (
        <ContextMenu
          clip={menu.clip}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onCopy={() => {
            void copy(menu.clip.id);
            setMenu(null);
          }}
          onPin={() => {
            void pin(menu.clip.id, !menu.clip.pinned);
            setMenu(null);
          }}
          onDelete={() => {
            void remove(menu.clip.id);
            setMenu(null);
          }}
        />
      )}
    </section>
  );
}
