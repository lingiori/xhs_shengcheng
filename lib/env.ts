import { z } from 'zod'

export const envSchema = z.object({
  LLM_PROVIDER: z.string().default('deepseek'),
  LLM_API_KEY: z.string().default('sk-dummy'),
  LLM_BASE_URL: z.string().url().default('https://api.deepseek.com/v1'),
  LLM_MODEL: z.string().default('deepseek-chat'),
  OPENCLI_PROFILE: z.string().optional(),
  OPENCLI_BROWSER_COMMAND_TIMEOUT: z.string().default('60'),
  DATA_DIR: z.string().default('./data'),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
})

export type Env = z.infer<typeof envSchema>

let _env: Env | null = null

export function getEnv(): Env {
  if (!_env) {
    _env = envSchema.parse(process.env)
  }
  return _env
}

export function resetEnv(): void {
  _env = null
}

// Lazy proxy so importing the module does not throw
export const env = new Proxy({} as Env, {
  get(_target, prop) {
    return getEnv()[prop as keyof Env]
  },
})
