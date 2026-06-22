import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { app } from 'electron';
import { runMigrations } from './migrations';

let db: Database.Database | null = null;

export function getDatabase() {
  if (db) return db;

  const userData = app.getPath('userData');
  fs.mkdirSync(userData, { recursive: true });

  db = new Database(path.join(userData, 'clipboard.sqlite'));
  runMigrations(db);
  return db;
}

export function getImageDir() {
  const dir = path.join(app.getPath('userData'), 'images');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
