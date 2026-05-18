import { NextRequest } from 'next/server'
import { z } from 'zod'
import { listNotes, deleteAllNotes } from '@/lib/storage/notes'

const querySchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().min(0).default(0),
  sourceType: z.string().optional(),
  status: z.string().optional(),
})

/**
 * GET /api/notes
 * 获取历史笔记列表（分页+筛选）
 *
 * 查询参数：
 * - limit: number (1-100, 默认20) - 每页数量
 * - offset: number (>=0, 默认0) - 偏移量
 * - sourceType: string - 按来源类型筛选（topic/xiaohongshu/ali1688/douyin/taobao）
 * - status: string - 按状态筛选（draft/finalized）
 *
 * 成功响应：{ ok: true, data: { items: NoteItem[], total: number } }
 * 失败响应：{ ok: false, error: { code, message, recoverable } }
 */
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

/**
 * DELETE /api/notes
 * 清空所有历史笔记
 *
 * 成功响应：{ ok: true, data: { deletedCount: number } }
 */
export async function DELETE() {
  const count = deleteAllNotes()
  return Response.json({ ok: true, data: { deletedCount: count } })
}
