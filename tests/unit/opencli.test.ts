import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { detectOpenCli, callOpenCli } from '@/lib/opencli'

vi.mock('execa', () => ({
  execa: vi.fn(),
}))

import { execa } from 'execa'
const mockedExeca = vi.mocked(execa)

describe('opencli wrapper', () => {
  beforeEach(() => {
    mockedExeca.mockClear()
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('detects opencli when available', async () => {
    mockedExeca.mockResolvedValue({ stdout: 'opencli v1.0.0', stderr: '' } as never)
    const result = await detectOpenCli()
    expect(result.ok).toBe(true)
    expect(result.version).toBe('opencli v1.0.0')
  })

  it('reports missing opencli', async () => {
    mockedExeca.mockRejectedValue(new Error('ENOENT'))
    const result = await detectOpenCli()
    expect(result.ok).toBe(false)
  })

  it('calls opencli and returns stdout', async () => {
    mockedExeca.mockResolvedValue({ stdout: '{"title":"hello"}', stderr: '' } as never)
    const out = await callOpenCli(['xiaohongshu', 'note', 'url'])
    expect(out).toBe('{"title":"hello"}')
  })

  it('maps bridge offline stderr to E_BROWSER_BRIDGE_OFFLINE', async () => {
    mockedExeca.mockResolvedValue({ stdout: '', stderr: 'Browser Bridge is offline' } as never)
    await expect(callOpenCli(['xiaohongshu', 'note', 'url'])).rejects.toMatchObject({
      code: 'E_BROWSER_BRIDGE_OFFLINE',
    })
  })

  it('maps not logged in stderr to E_NOT_LOGGED_IN', async () => {
    mockedExeca.mockResolvedValue({ stdout: '', stderr: 'not logged in' } as never)
    await expect(callOpenCli(['xiaohongshu', 'note', 'url'])).rejects.toMatchObject({
      code: 'E_NOT_LOGGED_IN',
    })
  })

  it('maps captcha stderr to E_PLATFORM_CAPTCHA', async () => {
    mockedExeca.mockResolvedValue({ stdout: '', stderr: 'captcha required' } as never)
    await expect(callOpenCli(['xiaohongshu', 'note', 'url'])).rejects.toMatchObject({
      code: 'E_PLATFORM_CAPTCHA',
    })
  })

  it('maps video stderr to E_VIDEO_NOT_SUPPORTED', async () => {
    mockedExeca.mockResolvedValue({ stdout: '', stderr: 'video notes are not supported' } as never)
    await expect(callOpenCli(['xiaohongshu', 'note', 'url'])).rejects.toMatchObject({
      code: 'E_VIDEO_NOT_SUPPORTED',
    })
  })

  it('maps ENOENT execa error to E_OPENCLI_NOT_INSTALLED', async () => {
    mockedExeca.mockRejectedValue(new Error('ENOENT opencli'))
    await expect(callOpenCli(['xiaohongshu', 'note', 'url'])).rejects.toMatchObject({
      code: 'E_OPENCLI_NOT_INSTALLED',
    })
  })
})
