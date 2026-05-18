import { NextRequest } from 'next/server'
import { z } from 'zod'
import { testLlmConnectivity } from '@/lib/llm/client'

const schema = z.object({
  provider: z.string(),
  baseUrl: z.string().url(),
  model: z.string(),
  apiKey: z.string(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const result = await testLlmConnectivity(parsed.data)
  return Response.json({ ok: result.ok, data: result })
}
