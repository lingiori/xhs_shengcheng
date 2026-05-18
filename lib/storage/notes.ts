import { getDb } from './db'
import { NoteRecord, NoteListItem, NoteStatus, sourceTypeSchema } from '../types'
import { z } from 'zod'

function serializeTags(tags: string[]): string {
  return JSON.stringify(tags)
}
function parseTags(raw: string): string[] {
  try { return JSON.parse(raw) } catch { return [] }
}
function serializeImages(images: string[]): string {
  return JSON.stringify(images)
}
function parseImages(raw: string): string[] {
  try { return JSON.parse(raw) } catch { return [] }
}

function rowToRecord(row: Record<string, unknown>): NoteRecord {
  return {
    id: String(row.id),
    sourceType: sourceTypeSchema.parse(row.source_type),
    sourceInput: String(row.source_input),
    title: String(row.title),
    body: String(row.body),
    tags: String(row.tags),
    coverImage: row.cover_image ? String(row.cover_image) : null,
    images: String(row.images),
    materialPack: row.material_pack ? String(row.material_pack) : null,
    imagePrompts: row.image_prompts ? String(row.image_prompts) : null,
    llmProvider: row.llm_provider ? String(row.llm_provider) : null,
    llmModel: row.llm_model ? String(row.llm_model) : null,
    status: row.status === 'finalized' ? 'finalized' : 'draft',
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
  }
}

export function createNote(data: Omit<NoteRecord, 'createdAt' | 'updatedAt'>): NoteRecord {
  const db = getDb()
  const now = Date.now()
  const stmt = db.prepare(`
    INSERT INTO notes (id, source_type, source_input, title, body, tags, cover_image, images, material_pack, image_prompts, llm_provider, llm_model, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  stmt.run(
    data.id,
    data.sourceType,
    data.sourceInput,
    data.title,
    data.body,
    data.tags,
    data.coverImage ?? null,
    data.images,
    data.materialPack ?? null,
    data.imagePrompts ?? null,
    data.llmProvider ?? null,
    data.llmModel ?? null,
    data.status,
    now,
    now
  )
  return { ...data, createdAt: now, updatedAt: now }
}

export function getNoteById(id: string): NoteRecord | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM notes WHERE id = ?')
  const row = stmt.get(id) as Record<string, unknown> | undefined
  return row ? rowToRecord(row) : undefined
}

export function listNotes(options?: { limit?: number; offset?: number; sourceType?: string; status?: string }): { items: NoteListItem[]; total: number } {
  const db = getDb()
  const limit = options?.limit ?? 20
  const offset = options?.offset ?? 0

  let where = '1=1'
  const params: unknown[] = []
  if (options?.sourceType) { where += ' AND source_type = ?'; params.push(options.sourceType) }
  if (options?.status) { where += ' AND status = ?'; params.push(options.status) }

  const countStmt = db.prepare(`SELECT COUNT(*) as total FROM notes WHERE ${where}`)
  const countRow = countStmt.get(...(params as (string | number)[])) as { total: number }
  const selectStmt = db.prepare(`
    SELECT id, source_type, title, status, created_at
    FROM notes WHERE ${where}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `)
  const rows = selectStmt.all(...(params as (string | number)[]), limit, offset) as Array<Record<string, unknown>>
  const items = rows.map(row => ({
    id: String(row.id),
    sourceType: sourceTypeSchema.parse(row.source_type),
    title: String(row.title),
    status: (row.status === 'finalized' ? 'finalized' : 'draft') as NoteStatus,
    createdAt: Number(row.created_at),
  }))

  return { items, total: countRow.total }
}

export function updateNote(id: string, updates: Partial<Omit<NoteRecord, 'id' | 'createdAt'>>): NoteRecord | undefined {
  const db = getDb()
  const existing = getNoteById(id)
  if (!existing) return undefined

  const now = Date.now()
  const fields: string[] = []
  const values: unknown[] = []

  if (updates.sourceType !== undefined) { fields.push('source_type = ?'); values.push(updates.sourceType) }
  if (updates.sourceInput !== undefined) { fields.push('source_input = ?'); values.push(updates.sourceInput) }
  if (updates.title !== undefined) { fields.push('title = ?'); values.push(updates.title) }
  if (updates.body !== undefined) { fields.push('body = ?'); values.push(updates.body) }
  if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(updates.tags) }
  if (updates.coverImage !== undefined) { fields.push('cover_image = ?'); values.push(updates.coverImage) }
  if (updates.images !== undefined) { fields.push('images = ?'); values.push(updates.images) }
  if (updates.materialPack !== undefined) { fields.push('material_pack = ?'); values.push(updates.materialPack) }
  if (updates.imagePrompts !== undefined) { fields.push('image_prompts = ?'); values.push(updates.imagePrompts) }
  if (updates.llmProvider !== undefined) { fields.push('llm_provider = ?'); values.push(updates.llmProvider) }
  if (updates.llmModel !== undefined) { fields.push('llm_model = ?'); values.push(updates.llmModel) }
  if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status) }
  fields.push('updated_at = ?'); values.push(now)
  values.push(id)

  const stmt = db.prepare(`UPDATE notes SET ${fields.join(', ')} WHERE id = ?`)
  stmt.run(...(values as (string | number | null)[]))

  return getNoteById(id)
}

export function deleteNote(id: string): boolean {
  const db = getDb()
  const stmt = db.prepare('DELETE FROM notes WHERE id = ?')
  const info = stmt.run(id)
  return (info as unknown as { changes: number }).changes > 0
}

export function deleteAllNotes(): number {
  const db = getDb()
  const stmt = db.prepare('DELETE FROM notes')
  const info = stmt.run()
  return (info as unknown as { changes: number }).changes
}

export function getStats() {
  const db = getDb()
  const totalStmt = db.prepare('SELECT COUNT(*) as total FROM notes')
  const totalRow = totalStmt.get() as { total: number }
  const sourceStmt = db.prepare('SELECT source_type, COUNT(*) as count FROM notes GROUP BY source_type')
  const sourceRows = sourceStmt.all() as Array<{ source_type: string; count: number }>
  const statusStmt = db.prepare('SELECT status, COUNT(*) as count FROM notes GROUP BY status')
  const statusRows = statusStmt.all() as Array<{ status: string; count: number }>
  return {
    totalNotes: totalRow.total,
    bySourceType: Object.fromEntries(sourceRows.map(r => [r.source_type, r.count])),
    byStatus: Object.fromEntries(statusRows.map(r => [r.status, r.count])),
  }
}
