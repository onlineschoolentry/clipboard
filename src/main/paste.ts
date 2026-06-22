import { execFile } from 'node:child_process';
import { shell } from 'electron';
import { hideMainWindow } from './window';
import { writeClipToClipboard } from './clipboardWatcher';

function run(command: string, args: string[]) {
  return new Promise<void>((resolve) => {
    execFile(command, args, () => resolve());
  });
}

async function pasteDarwin() {
  await run('osascript', ['-e', 'tell application "System Events" to keystroke "v" using command down']);
}

export async function pasteClip(id: string) {
  const clip = writeClipToClipboard(id);
  if (!clip) return false;

  hideMainWindow();
  await new Promise((resolve) => setTimeout(resolve, 120));

  try {
    await pasteDarwin();
  } catch {
    shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility');
  }

  return true;
}
