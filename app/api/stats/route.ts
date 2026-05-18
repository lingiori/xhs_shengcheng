import { getStats } from '@/lib/storage/notes'

export async function GET() {
  const stats = getStats()
  return Response.json({ ok: true, data: stats })
}
