import { NextRequest } from 'next/server'
import { getNoteById } from '@/lib/storage/notes'
import fs from 'fs'
import path from 'path'
import archiver from 'archiver'

/**
 * GET /api/notes/[id]/export
 * 导出单条笔记为 ZIP 文件（含 note.json + note.txt + 图片）
 *
 * 路由参数（Next.js 16 Promise 风格）：
 * - id: string - 笔记ID
 *
 * 成功响应：application/zip (Content-Disposition: attachment)
 * 失败响应：{ ok: false, error: { code: 'E_NOT_FOUND', message, recoverable } } (404)
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const note = getNoteById(id)
  if (!note) {
    return Response.json({ ok: false, error: { code: 'E_NOT_FOUND', message: '笔记不存在', recoverable: false } }, { status: 404 })
  }

  const archive = archiver('zip', { zlib: { level: 9 } })
  const chunks: Buffer[] = []
  archive.on('data', (chunk: Buffer) => chunks.push(chunk))

  archive.append(JSON.stringify({ title: note.title, body: note.body, tags: JSON.parse(note.tags), sourceType: note.sourceType }, null, 2), { name: 'note.json' })
  archive.append(`标题：${note.title}\n\n正文：\n${note.body}\n\n标签：${JSON.parse(note.tags).join(' ')}`, { name: 'note.txt' })

  const imagePaths = JSON.parse(note.images || '[]') as string[]
  for (const imgPath of imagePaths) {
    if (fs.existsSync(imgPath)) {
      archive.file(imgPath, { name: path.basename(imgPath) })
    }
  }

  await archive.finalize()
  const buf = Buffer.concat(chunks)

  return new Response(buf, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="note-${id}.zip"`,
    },
  })
}
