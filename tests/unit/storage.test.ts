import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { tmpdir } from 'os'
import { mkdtempSync, rmdirSync, unlinkSync } from 'fs'
import { join } from 'path'
import { closeDb, getDb, runMigrations } from '@/lib/storage/db'
import {
  createNote,
  getNoteById,
  listNotes,
  updateNote,
  deleteNote,
  deleteAllNotes,
  getStats,
} from '@/lib/storage/notes'
import { getSetting, setSetting, getAllSettings } from '@/lib/storage/settings'
import { resetEnv } from '@/lib/env'

function makeTempDir(): string {
  return mkdtempSync(join(tmpdir(), 'xhs-test-'))
}

function cleanupDir(dir: string) {
  try {
    rmdirSync(dir, { recursive: true })
  } catch {}
}

describe('storage', () => {
  let tmp: string
  beforeEach(() => {
    tmp = makeTempDir()
    process.env.DATA_DIR = tmp
    resetEnv()
    closeDb()
    runMigrations()
  })
  afterEach(() => {
    closeDb()
    cleanupDir(tmp)
    resetEnv()
  })

  describe('notes CRUD', () => {
    it('creates and retrieves a note', () => {
      const note = createNote({
        id: 'n1',
        sourceType: 'topic',
        sourceInput: 'hello',
        title: 'Test',
        body: 'Body',
        tags: '[]',
        images: '[]',
        status: 'draft',
      })
      expect(note.id).toBe('n1')
      expect(getNoteById('n1')?.title).toBe('Test')
    })

    it('lists notes with pagination', () => {
      createNote({ id: 'a', sourceType: 'topic', sourceInput: 'a', title: 'A', body: '', tags: '[]', images: '[]', status: 'draft' })
      createNote({ id: 'b', sourceType: 'xiaohongshu', sourceInput: 'b', title: 'B', body: '', tags: '[]', images: '[]', status: 'finalized' })
      const result = listNotes({ limit: 10, offset: 0 })
      expect(result.total).toBe(2)
      expect(result.items.map(i => i.title)).toContain('A')
      expect(result.items.map(i => i.title)).toContain('B')
    })

    it('filters by sourceType', () => {
      createNote({ id: 'a', sourceType: 'topic', sourceInput: 'a', title: 'A', body: '', tags: '[]', images: '[]', status: 'draft' })
      createNote({ id: 'b', sourceType: 'xiaohongshu', sourceInput: 'b', title: 'B', body: '', tags: '[]', images: '[]', status: 'draft' })
      const result = listNotes({ sourceType: 'xiaohongshu' })
      expect(result.total).toBe(1)
      expect(result.items[0].sourceType).toBe('xiaohongshu')
    })

    it('updates a note', () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'Old', body: '', tags: '[]', images: '[]', status: 'draft' })
      const updated = updateNote('n1', { title: 'New' })
      expect(updated?.title).toBe('New')
    })

    it('deletes a note', () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: '', tags: '[]', images: '[]', status: 'draft' })
      expect(deleteNote('n1')).toBe(true)
      expect(getNoteById('n1')).toBeUndefined()
    })

    it('returns stats', () => {
      createNote({ id: 'a', sourceType: 'topic', sourceInput: 'a', title: 'A', body: '', tags: '[]', images: '[]', status: 'draft' })
      createNote({ id: 'b', sourceType: 'topic', sourceInput: 'b', title: 'B', body: '', tags: '[]', images: '[]', status: 'finalized' })
      const stats = getStats()
      expect(stats.totalNotes).toBe(2)
      expect(stats.byStatus.finalized).toBe(1)
    })
  })

  describe('settings KV', () => {
    it('sets and gets a setting', () => {
      setSetting('llm_config', JSON.stringify({ provider: 'deepseek' }))
      expect(getSetting('llm_config')).toBe('{"provider":"deepseek"}')
    })

    it('returns all settings', () => {
      setSetting('llm_config', 'a')
      setSetting('theme', 'dark')
      const all = getAllSettings()
      expect(all.llm_config).toBe('a')
      expect(all.theme).toBe('dark')
    })
  })
})
