import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { tmpdir } from 'os'
import { mkdtempSync, rmdirSync } from 'fs'
import { join } from 'path'
import { closeDb, runMigrations } from '@/lib/storage/db'
import { resetEnv } from '@/lib/env'
import { createNote } from '@/lib/storage/notes'

function makeTempDir(): string {
  return mkdtempSync(join(tmpdir(), 'xhs-api-test-'))
}

function cleanupDir(dir: string) {
  try { rmdirSync(dir, { recursive: true }) } catch {}
}

// Helper to call Next.js route handlers
async function callRoute(handler: Function, req: Request, params?: Record<string, string>) {
  return handler(req, { params: Promise.resolve(params ?? {}) })
}

describe('API integration', () => {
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

  it('GET /api/notes returns empty list', async () => {
    const { GET } = await import('@/app/api/notes/route')
    const res = await callRoute(GET, new Request('http://localhost/api/notes'))
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.total).toBe(0)
  })

  it('GET /api/notes/:id returns 404 for missing', async () => {
    const { GET } = await import('@/app/api/notes/[id]/route')
    const res = await callRoute(GET, new Request('http://localhost/api/notes/missing'), { id: 'missing' })
    expect(res.status).toBe(404)
  })

  it('GET /api/notes/:id returns note', async () => {
    createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '[]', images: '[]', status: 'draft' })
    const { GET } = await import('@/app/api/notes/[id]/route')
    const res = await callRoute(GET, new Request('http://localhost/api/notes/n1'), { id: 'n1' })
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.title).toBe('T')
  })

  it('PATCH /api/notes/:id updates note', async () => {
    createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'Old', body: 'B', tags: '[]', images: '[]', status: 'draft' })
    const { PATCH } = await import('@/app/api/notes/[id]/route')
    const res = await callRoute(PATCH, new Request('http://localhost/api/notes/n1', {
      method: 'PATCH',
      body: JSON.stringify({ title: 'New' }),
    }), { id: 'n1' })
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.title).toBe('New')
  })

  it('DELETE /api/notes/:id removes note', async () => {
    createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '[]', images: '[]', status: 'draft' })
    const { DELETE } = await import('@/app/api/notes/[id]/route')
    const res = await callRoute(DELETE, new Request('http://localhost/api/notes/n1'), { id: 'n1' })
    const json = await res.json()
    expect(json.ok).toBe(true)
  })

  it('GET /api/stats returns zeros initially', async () => {
    const { GET } = await import('@/app/api/stats/route')
    const res = await callRoute(GET, new Request('http://localhost/api/stats'))
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.totalNotes).toBe(0)
  })

  it('GET /api/settings returns empty', async () => {
    const { GET } = await import('@/app/api/settings/route')
    const res = await callRoute(GET, new Request('http://localhost/api/settings'))
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(Object.keys(json.data)).toEqual([])
  })
})