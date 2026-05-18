import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getAllSettings, setSetting } from '@/lib/storage/settings'

/**
 * GET /api/settings
 * 获取当前系统配置（LLM 配置、数据目录等）
 *
 * 成功响应：{ ok: true, data: Record<string, string> }
 */
export async function GET() {
  const settings = getAllSettings()
  return Response.json({ ok: true, data: settings })
}

const putSchema = z.object({
  llm: z.object({
    provider: z.string().optional(),
    baseUrl: z.string().url().optional(),
    model: z.string().optional(),
    apiKey: z.string().optional(),
  }).optional(),
  paths: z.object({
    dataDir: z.string().optional(),
  }).optional(),
})

/**
 * PUT /api/settings
 * 更新系统配置
 *
 * 请求体：
 * - llm.provider: string - LLM 厂商（如 deepseek）
 * - llm.baseUrl: string - API Base URL
 * - llm.model: string - 模型名称
 * - llm.apiKey: string - API Key
 * - paths.dataDir: string - 数据存储目录
 *
 * 成功响应：{ ok: true, data: Record<string, string> }
 * 失败响应：{ ok: false, error: { code, message, recoverable } } (400)
 */
export async function PUT(req: NextRequest) {
  const body = await req.json()
  const parsed = putSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  if (parsed.data.llm) {
    setSetting('llm_config', JSON.stringify(parsed.data.llm))
  }
  if (parsed.data.paths?.dataDir) {
    setSetting('data_dir', parsed.data.paths.dataDir)
  }

  return Response.json({ ok: true, data: getAllSettings() })
}
