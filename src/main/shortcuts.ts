import { globalShortcut } from 'electron';
import { execFile } from 'node:child_process';
import { toggleMainWindow } from './window';
import { SettingsService } from './settings';

const captureShortcut = 'Command+Shift+S';

function captureToClipboard() {
  // macOS의 영역 선택 화면을 열고, 결과 이미지를 파일 대신 클립보드에 저장한다.
  execFile('/usr/sbin/screencapture', ['-i', '-c'], () => {
    // 사용자가 Esc로 취소할 수 있으므로 오류는 표시하지 않는다.
  });
}

export function registerShortcuts() {
  const settings = new SettingsService();
  globalShortcut.unregisterAll();
  const { shortcut } = settings.get();
  const ok = globalShortcut.register(shortcut, () => toggleMainWindow());
  if (!ok) {
    globalShortcut.register('Command+Option+V', () => toggleMainWindow());
  }

  globalShortcut.register(captureShortcut, captureToClipboard);
}

export function unregisterShortcuts() {
  globalShortcut.unregisterAll();
}
