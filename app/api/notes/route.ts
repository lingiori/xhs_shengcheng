import { NextRequest } from 'next/server'
import { z } from 'zod'
import { listNotes, deleteAllNotes } from '@/lib/storage/notes'

const querySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
  sourceType: z.string().optional(),
  status: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const parsed = querySchema.safeParse({
    limit: url.searchParams.get('limit') ?? undefined,
    offset: url.searchParams.get('offset') ?? undefined,
    sourceType: url.searchParams.get('sourceType') ?? undefined,
    status: url.searchParams.get('status') ?? undefined,
  })
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const result = listNotes(parsed.data)
  return Response.json({ ok: true, data: result })
}

export async function DELETE() {
  const count = deleteAllNotes()
  return Response.json({ ok: true, data: { deletedCount: count } })
}
