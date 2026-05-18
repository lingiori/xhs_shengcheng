import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getNoteById, updateNote, deleteNote } from '@/lib/storage/notes'
import { AppError } from '@/lib/errors'

const patchSchema = z.object({
  title: z.string().optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  coverImage: z.string().nullable().optional(),
  images: z.array(z.string()).optional(),
  status: z.enum(['draft', 'finalized']).optional(),
})

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const note = getNoteById(id)
  if (!note) {
    return Response.json({ ok: false, error: { code: 'E_NOT_FOUND', message: '笔记不存在', recoverable: false } }, { status: 404 })
  }
  return Response.json({ ok: true, data: note })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const updates: Record<string, unknown> = {}
  if (parsed.data.title !== undefined) updates.title = parsed.data.title
  if (parsed.data.body !== undefined) updates.body = parsed.data.body
  if (parsed.data.tags !== undefined) updates.tags = JSON.stringify(parsed.data.tags)
  if (parsed.data.coverImage !== undefined) updates.coverImage = parsed.data.coverImage
  if (parsed.data.images !== undefined) updates.images = JSON.stringify(parsed.data.images)
  if (parsed.data.status !== undefined) updates.status = parsed.data.status

  const note = updateNote(id, updates)
  if (!note) {
    return Response.json({ ok: false, error: { code: 'E_NOT_FOUND', message: '笔记不存在', recoverable: false } }, { status: 404 })
  }
  return Response.json({ ok: true, data: note })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const deleted = deleteNote(id)
  if (!deleted) {
    return Response.json({ ok: false, error: { code: 'E_NOT_FOUND', message: '笔记不存在', recoverable: false } }, { status: 404 })
  }
  return Response.json({ ok: true, data: { deleted: true } })
}
