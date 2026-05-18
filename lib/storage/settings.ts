import { getDb } from './db'

export type SettingKey = 'llm_config' | 'data_dir' | 'theme'

export function getSetting(key: SettingKey): string | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?')
  const row = stmt.get(key) as { value: string } | undefined
  return row?.value
}

export function setSetting(key: SettingKey, value: string): void {
  const db = getDb()
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
  stmt.run(key, value)
}

export function getAllSettings(): Record<string, string> {
  const db = getDb()
  const stmt = db.prepare('SELECT key, value FROM settings')
  const rows = stmt.all() as Array<{ key: string; value: string }>
  return Object.fromEntries(rows.map(r => [r.key, r.value]))
}
