import { detectOpenCli } from '@/lib/opencli'
import { testLlmConnectivity } from '@/lib/llm/client'
import { env } from '@/lib/env'

export async function GET() {
  const opencli = await detectOpenCli()
  const llm = await testLlmConnectivity({
    provider: env.LLM_PROVIDER,
    baseUrl: env.LLM_BASE_URL,
    model: env.LLM_MODEL,
    apiKey: env.LLM_API_KEY,
  })

  return Response.json({
    ok: true,
    data: {
      opencli: { healthy: opencli.ok, version: opencli.version },
      browserBridge: { healthy: opencli.ok }, // proxy through opencli status
      llm: { healthy: llm.ok, latencyMs: llm.latencyMs, error: llm.error },
    },
  })
}
