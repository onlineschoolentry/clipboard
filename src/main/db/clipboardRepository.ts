import crypto from 'node:crypto';
import { getDatabase } from './database';
import type { ClipboardClip, ClipInput, ClipType } from '../../shared/types';

type ClipRow = {
  id: string;
  type: ClipType;
  content: string | null;
  image_path: string | null;
  preview: string;
  hash: string;
  pinned: number;
  created_at: number;
  updated_at: number;
  last_used_at: number | null;
};

function rowToClip(row: ClipRow): ClipboardClip {
  return {
    id: row.id,
    type: row.type,
    content: row.content,
    imagePath: row.image_path,
    preview: row.preview,
    hash: row.hash,
    pinned: Boolean(row.pinned),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastUsedAt: row.last_used_at
  };
}

export function makeHash(value: string | Buffer) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export class ClipboardRepository {
  private db = getDatabase();

  list(query?: { type?: ClipType; search?: string; limit?: number }) {
    const clauses: string[] = [];
    const params: Record<string, string | number> = {};

    if (query?.type) {
      clauses.push('type = @type');
      params.type = query.type;
    }

    if (query?.search) {
      clauses.push('(preview LIKE @search OR content LIKE @search)');
      params.search = `%${query.search}%`;
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const limit = query?.limit ?? 200;

    const rows = this.db
      .prepare(
        `SELECT * FROM clips ${where}
         ORDER BY pinned DESC, updated_at DESC
         LIMIT @limit`
      )
      .all({ ...params, limit }) as ClipRow[];

    return rows.map(rowToClip);
  }

  upsert(input: ClipInput) {
    const now = Date.now();
    const existing = this.db.prepare('SELECT * FROM clips WHERE hash = ?').get(input.hash) as ClipRow | undefined;

    if (existing) {
      this.db
        .prepare(
          `UPDATE clips
           SET type = @type, content = @content, image_path = @imagePath, preview = @preview, updated_at = @updatedAt
           WHERE hash = @hash`
        )
        .run({
          type: input.type,
          content: input.content,
          imagePath: input.imagePath,
          preview: input.preview,
          updatedAt: now,
          hash: input.hash
        });
      return this.get(existing.id);
    }

    const id = crypto.randomUUID();
    this.db
      .prepare(
        `INSERT INTO clips (id, type, content, image_path, preview, hash, pinned, created_at, updated_at, last_used_at)
         VALUES (@id, @type, @content, @imagePath, @preview, @hash, 0, @createdAt, @updatedAt, NULL)`
      )
      .run({
        id,
        type: input.type,
        content: input.content,
        imagePath: input.imagePath,
        preview: input.preview,
        hash: input.hash,
        createdAt: now,
        updatedAt: now
      });

    return this.get(id);
  }

  get(id: string) {
    const row = this.db.prepare('SELECT * FROM clips WHERE id = ?').get(id) as ClipRow | undefined;
    return row ? rowToClip(row) : null;
  }

  markUsed(id: string) {
    this.db.prepare('UPDATE clips SET last_used_at = ?, updated_at = ? WHERE id = ?').run(Date.now(), Date.now(), id);
  }

  setPinned(id: string, pinned: boolean) {
    this.db.prepare('UPDATE clips SET pinned = ?, updated_at = ? WHERE id = ?').run(pinned ? 1 : 0, Date.now(), id);
    return this.get(id);
  }

  delete(id: string) {
    const clip = this.get(id);
    if (!clip || clip.pinned) return false;
    this.db.prepare('DELETE FROM clips WHERE id = ?').run(id);
    return true;
  }

  prune(limit: number) {
    this.db
      .prepare(
        `DELETE FROM clips
         WHERE pinned = 0
           AND id NOT IN (
             SELECT id FROM clips WHERE pinned = 0 ORDER BY updated_at DESC LIMIT ?
           )`
      )
      .run(limit);
  }
}
