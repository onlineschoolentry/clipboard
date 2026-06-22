import { BrowserWindow } from 'electron';

type ReleaseParts = { major: number };

function getDarwinMajor(): ReleaseParts {
  const [major = '0'] = process.getSystemVersion().split('.');
  return { major: Number(major) };
}

function tryLiquidGlass(win: BrowserWindow) {
  try {
    // macOS 26 Tahoe에서는 NSGlassEffectView 래퍼를 우선 사용한다.
    // 패키지 API 변화에 대비해 대표 export명을 순차적으로 탐색한다.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('electron-liquid-glass') as Record<string, unknown>;
    const candidates = [
      mod.default,
      mod.applyLiquidGlass,
      mod.enableLiquidGlass,
      mod.setLiquidGlass,
      mod.attachLiquidGlass,
      mod.createGlassEffect,
      mod.enable
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'function') {
        candidate(win, { material: 'hud', cornerRadius: 28 });
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

export function applyDarwinMaterial(win: BrowserWindow) {
  const { major } = getDarwinMajor();

  if (major >= 26 && tryLiquidGlass(win)) {
    return;
  }

  win.setVibrancy('under-window');
  const maybeWin = win as BrowserWindow & { setVisualEffectState?: (state: 'active' | 'inactive' | 'followWindow') => void };
  maybeWin.setVisualEffectState?.('active');
}
