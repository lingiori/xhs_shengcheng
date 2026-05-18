import { NextRequest } from 'next/server'
import { z } from 'zod'
import { getAllSettings, setSetting } from '@/lib/storage/settings'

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
