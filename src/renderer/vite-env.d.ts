/// <reference types="vite/client" />

import type { LiquidClipboardApi } from '../preload';

declare global {
  interface Window {
    liquidClipboard: LiquidClipboardApi;
  }
}
