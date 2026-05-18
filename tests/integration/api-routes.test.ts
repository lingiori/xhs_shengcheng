import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { tmpdir } from 'os'
import { mkdtempSync, rmdirSync, writeFileSync, mkdirSync } from 'fs'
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

describe('API Routes - comprehensive coverage', () => {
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
    vi.restoreAllMocks()
  })

  // ─── GET /api/healthz ───
  describe('GET /api/healthz', () => {
    it('returns health status with mocked deps', async () => {
      vi.doMock('@/lib/opencli', () => ({
        detectOpenCli: vi.fn().mockResolvedValue({ ok: true, version: '1.0.0' }),
      }))
      vi.doMock('@/lib/llm/client', () => ({
        testLlmConnectivity: vi.fn().mockResolvedValue({ ok: true, latencyMs: 100 }),
      }))

      const { GET } = await import('@/app/api/healthz/route')
      const res = await callRoute(GET, new Request('http://localhost/api/healthz'))
      const json = await res.json()
      expect(json.ok).toBe(true)
      expect(json.data.opencli.healthy).toBe(true)
      expect(json.data.llm.healthy).toBe(true)

      vi.doUnmock('@/lib/opencli')
      vi.doUnmock('@/lib/llm/client')
    })
  })

  // ─── GET /api/healthz/platforms ───
  describe('GET /api/healthz/platforms', () => {
    it('returns platform login status', async () => {
      vi.doMock('@/lib/opencli', () => ({
        callOpenCli: vi.fn().mockResolvedValue('xiaohongshu\n1688\n'),
      }))

      const { GET } = await import('@/app/api/healthz/platforms/route')
      const res = await callRoute(GET, new Request('http://localhost/api/healthz/platforms'))
      const json = await res.json()
      expect(json.ok).toBe(true)
      expect(json.data.xiaohongshu.loggedIn).toBe(true)
      expect(json.data.ali1688.loggedIn).toBe(true)
      expect(json.data.doubao.loggedIn).toBe(false)

      vi.doUnmock('@/lib/opencli')
    })

    it('handles opencli failure gracefully', async () => {
      vi.doMock('@/lib/opencli', () => ({
        callOpenCli: vi.fn().mockRejectedValue(new Error('fail')),
      }))

      const { GET } = await import('@/app/api/healthz/platforms/route')
      const res = await callRoute(GET, new Request('http://localhost/api/healthz/platforms'))
      const json = await res.json()
      expect(json.ok).toBe(true)
      expect(json.data.xiaohongshu.loggedIn).toBe(false)

      vi.doUnmock('@/lib/opencli')
    })
  })

  // ─── POST /api/generate ───
  describe('POST /api/generate', () => {
    it('returns SSE stream for topic input', async () => {
      vi.doMock('@/lib/llm/generate', () => ({
        generateStream: vi.fn().mockImplementation(async function* () {
          yield 'chunk1'
          return { title: 'Test Title', body: 'Test Body', tags: ['tag1'] }
        }),
      }))
      vi.doMock('@/lib/images/download', () => ({
        downloadImages: vi.fn().mockResolvedValue([]),
      }))
      vi.doMock('@/lib/images/pick-cover', () => ({
        pickBestCover: vi.fn().mockResolvedValue(undefined),
      }))

      const { POST } = await import('@/app/api/generate/route')
      const res = await callRoute(POST, new Request('http://localhost/api/generate', {
        method: 'POST',
        body: JSON.stringify({ input: 'hello world' }),
      }))

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('text/event-stream')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let hasDetect = false
      let hasFinal = false

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        if (buffer.includes('"phase":"detect"')) hasDetect = true
        if (buffer.includes('"phase":"final"')) hasFinal = true
      }

      expect(hasDetect).toBe(true)
      expect(hasFinal).toBe(true)

      vi.doUnmock('@/lib/llm/generate')
      vi.doUnmock('@/lib/images/download')
      vi.doUnmock('@/lib/images/pick-cover')
    })

    it('returns 400 for invalid request body', async () => {
      const { POST } = await import('@/app/api/generate/route')
      const res = await callRoute(POST, new Request('http://localhost/api/generate', {
        method: 'POST',
        body: JSON.stringify({}),
      }))
      expect(res.status).toBe(400)
      const json = await res.json()
      expect(json.ok).toBe(false)
      expect(json.error.code).toBe('E_BAD_REQUEST')
    })
  })

  // ─── POST /api/generate/rewrite ───
  describe('POST /api/generate/rewrite', () => {
    it('returns SSE stream for rewrite', async () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '[]', images: '[]', status: 'draft' })

      vi.doMock('@/lib/llm/rewrite', () => ({
        rewriteParagraph: vi.fn().mockImplementation(async function* () {
          yield 'rewritten'
          return 'rewritten text'
        }),
      }))

      const { POST } = await import('@/app/api/generate/rewrite/route')
      const res = await callRoute(POST, new Request('http://localhost/api/generate/rewrite', {
        method: 'POST',
        body: JSON.stringify({ noteId: 'n1', selectedText: 'B' }),
      }))

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('text/event-stream')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let hasGenerate = false
      let hasFinal = false

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        if (buffer.includes('"phase":"generate"')) hasGenerate = true
        if (buffer.includes('"phase":"final"')) hasFinal = true
      }

      expect(hasGenerate).toBe(true)
      expect(hasFinal).toBe(true)

      vi.doUnmock('@/lib/llm/rewrite')
    })

    it('returns error when note not found', async () => {
      const { POST } = await import('@/app/api/generate/rewrite/route')
      const res = await callRoute(POST, new Request('http://localhost/api/generate/rewrite', {
        method: 'POST',
        body: JSON.stringify({ noteId: 'nonexistent', selectedText: 'text' }),
      }))

      expect(res.status).toBe(200)
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
      }

      expect(buffer.includes('"phase":"error"')).toBe(true)
      expect(buffer.includes('E_NOT_FOUND')).toBe(true)
    })

    it('returns 400 for invalid request', async () => {
      const { POST } = await import('@/app/api/generate/rewrite/route')
      const res = await callRoute(POST, new Request('http://localhost/api/generate/rewrite', {
        method: 'POST',
        body: JSON.stringify({}),
      }))
      expect(res.status).toBe(400)
    })
  })

  // ─── GET /api/export-all ───
  describe('GET /api/export-all', () => {
    it('returns zip with notes and settings', async () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '[]', images: '[]', status: 'draft' })

      const { GET } = await import('@/app/api/export-all/route')
      const res = await callRoute(GET, new Request('http://localhost/api/export-all'))

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('application/zip')
      expect(res.headers.get('Content-Disposition')).toContain('export-all.zip')

      const buf = await res.arrayBuffer()
      expect(buf.byteLength).toBeGreaterThan(0)
    })
  })

  // ─── GET /api/images/[...path] ───
  describe('GET /api/images/[...path]', () => {
    it('returns image file', async () => {
      const imgDir = join(tmp, 'images', 'test')
      mkdirSync(imgDir, { recursive: true })
      writeFileSync(join(imgDir, 'pic.jpg'), Buffer.from('fake-image'))

      const { GET } = await import('@/app/api/images/[...path]/route')
      const res = await callRoute(GET, new Request('http://localhost/api/images/test/pic.jpg'), { path: ['test', 'pic.jpg'] })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('image/jpeg')
    })

    it('returns 404 for missing image', async () => {
      const { GET } = await import('@/app/api/images/[...path]/route')
      const res = await callRoute(GET, new Request('http://localhost/api/images/test/missing.jpg'), { path: ['test', 'missing.jpg'] })

      expect(res.status).toBe(404)
    })

    it('returns 400 for path traversal attempt', async () => {
      const { GET } = await import('@/app/api/images/[...path]/route')
      const res = await callRoute(GET, new Request('http://localhost/api/images/../../etc/passwd'), { path: ['..', '..', 'etc', 'passwd'] })

      expect(res.status).toBe(400)
    })
  })

  // ─── GET /api/notes/[id]/export ───
  describe('GET /api/notes/[id]/export', () => {
    it('returns zip for existing note', async () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '["t1","t2"]', images: '[]', status: 'draft' })

      const { GET } = await import('@/app/api/notes/[id]/export/route')
      const res = await callRoute(GET, new Request('http://localhost/api/notes/n1/export'), { id: 'n1' })

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('application/zip')
    })

    it('returns 404 for missing note', async () => {
      const { GET } = await import('@/app/api/notes/[id]/export/route')
      const res = await callRoute(GET, new Request('http://localhost/api/notes/missing/export'), { id: 'missing' })

      expect(res.status).toBe(404)
    })
  })

  // ─── GET /api/docs ───
  describe('GET /api/docs', () => {
    it('returns swagger HTML', async () => {
      const { GET } = await import('@/app/api/docs/route')
      const res = await callRoute(GET, new Request('http://localhost/api/docs'))

      expect(res.status).toBe(200)
      expect(res.headers.get('Content-Type')).toBe('text/html; charset=utf-8')
      const html = await res.text()
      expect(html).toContain('swagger-ui')
      expect(html).toContain('/generate')
    })
  })

  // ─── DELETE /api/notes ───
  describe('DELETE /api/notes', () => {
    it('deletes all notes', async () => {
      createNote({ id: 'n1', sourceType: 'topic', sourceInput: 'hello', title: 'T', body: 'B', tags: '[]', images: '[]', status: 'draft' })
      createNote({ id: 'n2', sourceType: 'topic', sourceInput: 'hello2', title: 'T2', body: 'B2', tags: '[]', images: '[]', status: 'draft' })

      const { DELETE } = await import('@/app/api/notes/route')
      const res = await callRoute(DELETE, new Request('http://localhost/api/notes', { method: 'DELETE' }))
      const json = await res.json()

      expect(json.ok).toBe(true)
      expect(json.data.deletedCount).toBe(2)
    })
  })

  // ─── PUT /api/settings ───
  describe('PUT /api/settings', () => {
    it('updates settings', async () => {
      const { PUT } = await import('@/app/api/settings/route')
      const res = await callRoute(PUT, new Request('http://localhost/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ llm: { provider: 'test', baseUrl: 'https://test.com', model: 'm', apiKey: 'k' } }),
      }))
      const json = await res.json()

      expect(json.ok).toBe(true)
      expect(json.data.llm_config).toBeDefined()
    })

    it('returns 400 for invalid body', async () => {
      const { PUT } = await import('@/app/api/settings/route')
      const res = await callRoute(PUT, new Request('http://localhost/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ llm: { baseUrl: 'not-a-url' } }),
      }))
      expect(res.status).toBe(400)
    })
  })

  // ─── POST /api/settings/test-llm ───
  describe('POST /api/settings/test-llm', () => {
    it('tests LLM connectivity', async () => {
      vi.doMock('@/lib/llm/client', () => ({
        testLlmConnectivity: vi.fn().mockResolvedValue({ ok: true, latencyMs: 50 }),
      }))

      const { POST } = await import('@/app/api/settings/test-llm/route')
      const res = await callRoute(POST, new Request('http://localhost/api/settings/test-llm', {
        method: 'POST',
        body: JSON.stringify({ provider: 'test', baseUrl: 'https://test.com/v1', model: 'm', apiKey: 'k' }),
      }))
      const json = await res.json()

      expect(json.ok).toBe(true)
      expect(json.data.ok).toBe(true)

      vi.doUnmock('@/lib/llm/client')
    })

    it('returns 400 for invalid params', async () => {
      const { POST } = await import('@/app/api/settings/test-llm/route')
      const res = await callRoute(POST, new Request('http://localhost/api/settings/test-llm', {
        method: 'POST',
        body: JSON.stringify({ provider: 'test' }),
      }))
      expect(res.status).toBe(400)
    })
  })
})
