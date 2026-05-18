import { NextRequest } from 'next/server'
import { z } from 'zod'
import { testLlmConnectivity } from '@/lib/llm/client'

const schema = z.object({
  provider: z.string(),
  baseUrl: z.string().url(),
  model: z.string(),
  apiKey: z.string(),
})

/**
 * POST /api/settings/test-llm
 * 测试 LLM 连通性
 *
 * 请求体：
 * - provider: string (必填) - LLM 厂商
 * - baseUrl: string (必填) - API Base URL
 * - model: string (必填) - 模型名称
 * - apiKey: string (必填) - API Key
 *
 * 成功响应：{ ok: true, data: { ok: true, latencyMs: number } }
 * 失败响应：{ ok: false, data: { ok: false, error: string } } 或 { ok: false, error: { code, message, recoverable } } (400)
 */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const result = await testLlmConnectivity(parsed.data)
  return Response.json({ ok: result.ok, data: result })
}
