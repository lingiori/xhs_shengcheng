import { detectOpenCli } from '@/lib/opencli'
import { testLlmConnectivity } from '@/lib/llm/client'
import { env } from '@/lib/env'

/**
 * GET /api/healthz
 * 系统健康检查：检查 OpenCLI、Browser Bridge、LLM 连通性
 *
 * 成功响应：{ ok: true, data: { opencli: { healthy, version }, browserBridge: { healthy }, llm: { healthy, latencyMs, error } } }
 */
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
