import { DatabaseSync } from 'node:sqlite'
import path from 'path'
import { env } from '../env'

let db: DatabaseSync | null = null

export function getDb(): DatabaseSync {
  if (db) return db
  const dataDir = env.DATA_DIR
  const dbPath = path.resolve(dataDir, 'app.db')
  db = new DatabaseSync(dbPath)
  // Enable WAL mode
  db.exec('PRAGMA journal_mode = WAL;')
  db.exec('PRAGMA foreign_keys = ON;')
  return db
}

export function closeDb(): void {
  if (db) {
    db.close()
    db = null
  }
}

export function runMigrations(): void {
  const database = getDb()
  const version = database.prepare('PRAGMA user_version;').get() as { user_version: number }
  const currentVersion = version?.user_version ?? 0

  if (currentVersion >= 1) return

  // Migration 001
  database.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      source_type TEXT NOT NULL,
      source_input TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT,
      images TEXT NOT NULL DEFAULT '[]',
      material_pack TEXT,
      image_prompts TEXT,
      llm_provider TEXT,
      llm_model TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notes_created ON notes(created_at DESC);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    PRAGMA user_version = 1;
  `)
}
