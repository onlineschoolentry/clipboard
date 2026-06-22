export type PlatformName = 'darwin' | 'win32' | 'linux' | string;

export type ClipType = 'text' | 'image' | 'url' | 'file';

export interface ClipboardClip {
  id: string;
  type: ClipType;
  content: string | null;
  imagePath: string | null;
  preview: string;
  hash: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number | null;
}

export interface AppSettings {
  shortcut: string;
  historyLimit: number;
  exclusionPatterns: string[];
  launchAtLogin: boolean;
}

export type ClipInput = Pick<ClipboardClip, 'type' | 'content' | 'imagePath' | 'preview' | 'hash'>;
