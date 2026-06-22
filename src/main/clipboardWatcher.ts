import fs from 'node:fs';
import path from 'node:path';
import { clipboard, nativeImage } from 'electron';
import { ClipboardRepository, makeHash } from './db/clipboardRepository';
import { getImageDir } from './db/database';
import { SettingsService } from './settings';
import { getMainWindow } from './window';
import { ipcChannels } from './ipc/channels';
import type { ClipType } from '../shared/types';

let timer: NodeJS.Timeout | null = null;
let lastHash = '';

function notifyClipboardUpdated() {
  const window = getMainWindow();
  if (window && !window.isDestroyed()) {
    window.webContents.send(ipcChannels.clipboardUpdated);
  }
}

function classifyText(text: string): ClipType {
  const trimmed = text.trim();
  if (/^https?:\/\/\S+$/i.test(trimmed)) return 'url';
  if (/^file:\/\//i.test(trimmed)) return 'file';
  if (/^[a-zA-Z]:\\/.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('~/')) return 'file';
  return 'text';
}

function previewText(text: string) {
  return text.replace(/\s+/g, ' ').trim().slice(0, 240);
}

function captureImage() {
  const repo = new ClipboardRepository();
  const settings = new SettingsService();
  const image = clipboard.readImage();
  if (image.isEmpty()) return false;

  const png = image.toPNG();
  const hash = makeHash(png);
  if (hash === lastHash) return true;

  const imagePath = path.join(getImageDir(), `${hash}.png`);
  if (!fs.existsSync(imagePath)) fs.writeFileSync(imagePath, png);

  repo.upsert({
    type: 'image',
    content: null,
    imagePath,
    preview: '이미지 클립',
    hash
  });

  lastHash = hash;
  repo.prune(settings.get().historyLimit);
  notifyClipboardUpdated();
  return true;
}

function captureText() {
  const repo = new ClipboardRepository();
  const settings = new SettingsService();
  const text = clipboard.readText();
  if (!text.trim()) return false;
  if (settings.isExcluded(text)) return true;

  const hash = makeHash(text);
  if (hash === lastHash) return true;

  repo.upsert({
    type: classifyText(text),
    content: text,
    imagePath: null,
    preview: previewText(text),
    hash
  });

  lastHash = hash;
  repo.prune(settings.get().historyLimit);
  notifyClipboardUpdated();
  return true;
}

export function startClipboardWatcher() {
  if (timer) return;

  timer = setInterval(() => {
    try {
      if (captureImage()) return;
      captureText();
    } catch {
      // 클립보드는 다른 프로세스와 경합할 수 있으므로 다음 tick에서 재시도한다.
    }
  }, 250);
}

export function stopClipboardWatcher() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

export function writeClipToClipboard(id: string) {
  const repo = new ClipboardRepository();
  const clip = repo.get(id);
  if (!clip) return null;

  if (clip.type === 'image' && clip.imagePath) {
    clipboard.writeImage(nativeImage.createFromPath(clip.imagePath));
  } else if (clip.content) {
    clipboard.writeText(clip.content);
  }

  repo.markUsed(id);
  return clip;
}
