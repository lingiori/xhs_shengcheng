import { execa } from 'execa'
import { AppError } from './errors'

const OPENCLI_TIMEOUT = 60_000

export async function detectOpenCli(): Promise<{ ok: boolean; version?: string; error?: string }> {
  try {
    const { stdout } = await execa('opencli', ['--version'], { timeout: 5_000 })
    return { ok: true, version: stdout.trim() }
  } catch {
    return { ok: false, error: 'opencli not found' }
  }
}

export async function callOpenCli(args: string[], options?: { timeout?: number; cwd?: string }): Promise<string> {
  const timeout = options?.timeout ?? OPENCLI_TIMEOUT
  try {
    const { stdout, stderr } = await execa('opencli', args, { timeout, cwd: options?.cwd })
    if (stderr) {
      const err = mapStderrToError(stderr)
      if (err) throw err
    }
    return stdout
  } catch (err: unknown) {
    if (err instanceof AppError) throw err
    if (err instanceof Error) {
      // execa error
      const message = err.message
      if (message.includes('bridge offline') || message.includes('Browser Bridge')) {
        throw new AppError('E_BROWSER_BRIDGE_OFFLINE', undefined, true)
      }
      if (message.includes('not logged in') || message.includes('登录')) {
        throw new AppError('E_NOT_LOGGED_IN', undefined, true)
      }
      if (message.includes('captcha') || message.includes('验证')) {
        throw new AppError('E_PLATFORM_CAPTCHA', undefined, true)
      }
      if (message.includes('ENOENT') || message.includes('not found')) {
        throw new AppError('E_OPENCLI_NOT_INSTALLED', undefined, true)
      }
      throw new AppError('E_UNKNOWN_PARSE', err.message, true)
    }
    throw new AppError('E_UNKNOWN_PARSE', 'Unknown OpenCLI error', true)
  }
}

export async function downloadViaOpenCli(args: string[], outputDir: string): Promise<void> {
  await callOpenCli([...args, '--output', outputDir], { timeout: 120_000 })
}

function mapStderrToError(stderr: string): AppError | null {
  const s = stderr.toLowerCase()
  if (s.includes('bridge offline') || s.includes('browser bridge')) {
    return new AppError('E_BROWSER_BRIDGE_OFFLINE', undefined, true)
  }
  if (s.includes('not logged in') || s.includes('登录')) {
    return new AppError('E_NOT_LOGGED_IN', undefined, true)
  }
  if (s.includes('captcha') || s.includes('验证')) {
    return new AppError('E_PLATFORM_CAPTCHA', undefined, true)
  }
  if (s.includes('video')) {
    return new AppError('E_VIDEO_NOT_SUPPORTED', undefined, false)
  }
  return null
}
