import { app } from 'electron';
import { getDatabase } from './db/database';
import type { AppSettings } from '../shared/types';

const defaultShortcut = process.platform === 'darwin' ? 'Command+Shift+V' : 'Control+Shift+V';

const defaults: AppSettings = {
  shortcut: defaultShortcut,
  historyLimit: 200,
  exclusionPatterns: [],
  launchAtLogin: false
};

export class SettingsService {
  private db = getDatabase();

  get(): AppSettings {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
    const map = new Map(rows.map((row) => [row.key, row.value]));

    return {
      shortcut: map.get('shortcut') ?? defaults.shortcut,
      historyLimit: Number(map.get('historyLimit') ?? defaults.historyLimit),
      exclusionPatterns: JSON.parse(map.get('exclusionPatterns') ?? JSON.stringify(defaults.exclusionPatterns)),
      launchAtLogin: (map.get('launchAtLogin') ?? String(defaults.launchAtLogin)) === 'true'
    };
  }

  update(patch: Partial<AppSettings>) {
    const current = this.get();
    const next: AppSettings = { ...current, ...patch };
    const write = this.db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');

    write.run('shortcut', next.shortcut);
    write.run('historyLimit', String(next.historyLimit));
    write.run('exclusionPatterns', JSON.stringify(next.exclusionPatterns));
    write.run('launchAtLogin', String(next.launchAtLogin));

    app.setLoginItemSettings({ openAtLogin: next.launchAtLogin });
    return next;
  }

  isExcluded(text: string) {
    const { exclusionPatterns } = this.get();
    return exclusionPatterns.some((pattern) => {
      try {
        return new RegExp(pattern, 'i').test(text);
      } catch {
        return false;
      }
    });
  }
}
