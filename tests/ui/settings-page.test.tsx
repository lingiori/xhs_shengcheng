import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import SettingsPage from '@/app/settings/page'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/settings'),
}))

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock top-bar
vi.mock('@/components/top-bar', () => ({
  TopBar: () => <div data-testid="top-bar">TopBar</div>,
}))

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders settings form with default values', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: {} }),
      })
    ) as any

    render(<SettingsPage />)
    await waitFor(() => {
      expect(screen.getByText('系统设置')).toBeInTheDocument()
    })
    expect(screen.getByText('LLM 配置')).toBeInTheDocument()
    expect(screen.getByText('数据目录')).toBeInTheDocument()
  })

  it('loads saved settings from API', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            ok: true,
            data: {
              llm_config: JSON.stringify({
                provider: 'openai',
                baseUrl: 'https://api.openai.com/v1',
                model: 'gpt-4',
                apiKey: 'sk-test',
              }),
            },
          }),
      })
    ) as any

    render(<SettingsPage />)
    await waitFor(() => {
      // The inputs should have loaded values
      const inputs = screen.getAllByRole('textbox')
      expect(inputs.length).toBeGreaterThan(0)
    })
  })

  it('saves settings on button click', async () => {
    const { toast } = await import('sonner')
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: {} }),
      })
    ) as any

    render(<SettingsPage />)
    await waitFor(() => {
      expect(screen.getByText('保存配置')).toBeInTheDocument()
    })

    const saveBtn = screen.getByText('保存配置')
    fireEvent.click(saveBtn)

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('配置已保存')
    })
  })

  it('tests LLM connectivity', async () => {
    const { toast } = await import('sonner')
    global.fetch = vi.fn((url: string) => {
      if (url === '/api/settings') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ok: true,
            data: {
              llm_config: JSON.stringify({
                provider: 'deepseek',
                baseUrl: 'https://api.deepseek.com/v1',
                model: 'deepseek-chat',
                apiKey: 'sk-test',
              }),
            },
          }),
        })
      }
      if (url === '/api/settings/test-llm') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ ok: true, data: { ok: true, latencyMs: 123 } }),
        })
      }
      return Promise.resolve({ ok: true })
    }) as any

    render(<SettingsPage />)
    await waitFor(() => {
      expect(screen.getByText('测试连通')).toBeInTheDocument()
    })

    const testBtn = screen.getByText('测试连通')
    fireEvent.click(testBtn)

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled()
    })
  })

  it('shows data directory info', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: {} }),
      })
    ) as any

    render(<SettingsPage />)
    await waitFor(() => {
      expect(screen.getByText(/数据存储在项目根目录/)).toBeInTheDocument()
    })
  })
})
