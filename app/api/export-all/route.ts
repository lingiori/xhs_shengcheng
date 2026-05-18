import { getDb } from '@/lib/storage/db'
import { getAllSettings } from '@/lib/storage/settings'
import fs from 'fs'
import path from 'path'
import archiver from 'archiver'

/**
 * GET /api/export-all
 * 导出全部数据为 ZIP 文件（含 notes.json + settings.json + 所有图片）
 *
 * 成功响应：application/zip (Content-Disposition: attachment; filename="export-all.zip")
 */
export async function GET() {
  const db = getDb()
  const stmt = db.prepare('SELECT id, title, body, tags, images, source_type, status, created_at FROM notes ORDER BY created_at DESC')
  const items = stmt.all() as Array<{ id: string; title: string; body: string; tags: string; images: string; source_type: string; status: string; created_at: number }>
  const settings = getAllSettings()

  const archive = archiver('zip', { zlib: { level: 9 } })
  const chunks: Buffer[] = []
  archive.on('data', (chunk: Buffer) => chunks.push(chunk))

  archive.append(JSON.stringify(items, null, 2), { name: 'notes.json' })
  archive.append(JSON.stringify(settings, null, 2), { name: 'settings.json' })

  for (const note of items) {
    const imagePaths = JSON.parse(note.images || '[]') as string[]
    for (const imgPath of imagePaths) {
      if (fs.existsSync(imgPath)) {
        archive.file(imgPath, { name: path.join('images', note.id, path.basename(imgPath)) })
      }
    }
  }

  await archive.finalize()
  const buf = Buffer.concat(chunks)

  return new Response(buf, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="export-all.zip"',
    },
  })
}
