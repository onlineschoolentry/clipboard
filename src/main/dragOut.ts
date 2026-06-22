import fs from 'node:fs';
import { IpcMainInvokeEvent, nativeImage } from 'electron';
import { ClipboardRepository } from './db/clipboardRepository';

function fallbackIcon() {
  return nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAh0lEQVR4Ae3bMQ7AIAwEwPz/07mTqEIhJ6GL5Bt4JZYkSkHcdgD/5yRAgAABAgQIECCAm8yxWlWlqfY35gIEtAVg8QYECBAgQIAAAQL6DQgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBAgQIECAAAECBPwLBAgQIECAAAECBAjwA8wKBHkNk3HBAAAAAElFTkSuQmCC'
  );
}

export function startImageDrag(event: IpcMainInvokeEvent, id: string) {
  const repo = new ClipboardRepository();
  const clip = repo.get(id);
  if (!clip || clip.type !== 'image' || !clip.imagePath || !fs.existsSync(clip.imagePath)) {
    return false;
  }

  const imageIcon = nativeImage.createFromPath(clip.imagePath).resize({ width: 64, height: 64, quality: 'best' });
  const icon = imageIcon.isEmpty() ? fallbackIcon() : imageIcon;

  event.sender.startDrag({
    file: clip.imagePath,
    icon
  });

  return true;
}
