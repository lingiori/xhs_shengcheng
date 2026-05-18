import { getStats } from '@/lib/storage/notes'

/**
 * GET /api/stats
 * 获取使用统计（笔记总数、各来源数量等）
 *
 * 成功响应：{ ok: true, data: StatsData }
 */
export async function GET() {
  const stats = getStats()
  return Response.json({ ok: true, data: stats })
}
