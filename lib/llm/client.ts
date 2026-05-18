import OpenAI from 'openai'
import { getSetting } from '../storage/settings'
import { env } from '../env'

export interface LlmConfig {
  provider: string
  baseUrl: string
  model: string
  apiKey: string
}

function getRuntimeConfig(): LlmConfig {
  const settingsRaw = getSetting('llm_config')
  const settings = settingsRaw ? JSON.parse(settingsRaw) : {}
  return {
    provider: settings.provider ?? env.LLM_PROVIDER,
    baseUrl: settings.baseUrl ?? env.LLM_BASE_URL,
    model: settings.model ?? env.LLM_MODEL,
    apiKey: settings.apiKey ?? env.LLM_API_KEY,
  }
}

export function getLlmConfig(): LlmConfig {
  return getRuntimeConfig()
}

export function createClient(config?: Partial<LlmConfig>): OpenAI {
  const runtime = getRuntimeConfig()
  const c = { ...runtime, ...config }
  return new OpenAI({
    baseURL: c.baseUrl,
    apiKey: c.apiKey,
    timeout: 120_000,
    maxRetries: 2,
  })
}

export async function testLlmConnectivity(cfg: LlmConfig): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now()
  try {
    const client = new OpenAI({ baseURL: cfg.baseUrl, apiKey: cfg.apiKey, timeout: 30_000 })
    await client.chat.completions.create({
      model: cfg.model,
      messages: [{ role: 'user', content: 'hi' }],
      max_tokens: 5,
      stream: false,
    })
    return { ok: true, latencyMs: Date.now() - start }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    return { ok: false, latencyMs: Date.now() - start, error: message }
  }
}
