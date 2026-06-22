import { BrowserWindow, nativeTheme } from 'electron';

function applyElectronAcrylic(win: BrowserWindow) {
  const maybeWin = win as BrowserWindow & {
    setBackgroundMaterial?: (material: 'auto' | 'none' | 'mica' | 'acrylic' | 'tabbed') => void;
  };

  if (typeof maybeWin.setBackgroundMaterial === 'function') {
    maybeWin.setBackgroundMaterial('acrylic');
    return true;
  }

  return false;
}

function applyMicaElectron(win: BrowserWindow) {
  try {
    // Electron 내장 API가 없는 런타임을 위한 Windows 11 보강 어댑터.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('mica-electron') as Record<string, unknown>;
    const fn = mod.setMicaEffect ?? mod.setAcrylicEffect ?? mod.default;

    if (typeof fn === 'function') {
      fn(win, true);
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function applyWindowsMaterial(win: BrowserWindow) {
  nativeTheme.themeSource = 'dark';

  if (applyElectronAcrylic(win)) return;
  if (applyMicaElectron(win)) return;

  win.setBackgroundColor('#141416');
}
