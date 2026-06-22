import Database from 'better-sqlite3';

export function runMigrations(db: Database.Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS clips (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      content TEXT,
      image_path TEXT,
      preview TEXT NOT NULL,
      hash TEXT NOT NULL UNIQUE,
      pinned INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      last_used_at INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_clips_updated_at ON clips(updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_clips_type ON clips(type);
    CREATE INDEX IF NOT EXISTS idx_clips_pinned ON clips(pinned);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}
