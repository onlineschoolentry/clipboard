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

async function pasteWin32() {
  const script = 'Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait("^v")';
  await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script]);
}

export async function pasteClip(id: string) {
  const clip = writeClipToClipboard(id);
  if (!clip) return false;

  hideMainWindow();
  await new Promise((resolve) => setTimeout(resolve, 120));

  if (process.platform === 'darwin') {
    try {
      await pasteDarwin();
    } catch {
      shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility');
    }
  } else if (process.platform === 'win32') {
    await pasteWin32();
  }

  return true;
}
