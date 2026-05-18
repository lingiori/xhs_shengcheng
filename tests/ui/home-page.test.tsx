import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import HomePage from '@/app/page'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/'),
}))

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock top-bar
vi.mock('@/components/top-bar', () => ({
  TopBar: () => <div data-testid="top-bar">TopBar</div>,
}))

describe('HomePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders input field and generate button', () => {
    render(<HomePage />)
    expect(screen.getByPlaceholderText(/输入主题文字/)).toBeInTheDocument()
    expect(screen.getByText('生成')).toBeInTheDocument()
  })

  it('generate button is disabled when input is empty', () => {
    render(<HomePage />)
    const btn = screen.getByText('生成').closest('button')
    expect(btn).toBeDisabled()
  })

  it('generate button is enabled when input has text', () => {
    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test topic' } })
    const btn = screen.getByText('生成').closest('button')
    expect(btn).not.toBeDisabled()
  })

  it('shows loading state during SSE stream', async () => {
    const { toast } = await import('sonner')
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"detect","sourceType":"topic"}\n\n'),
        })
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"generate","chunk":"hello"}\n\n'),
        })
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"final","note":{"title":"T","body":"B","tags":["t1"]},"noteId":"n1"}\n\n'),
        })
        .mockResolvedValueOnce({ done: true, value: undefined }),
      releaseLock: vi.fn(),
    }
    const mockBody = {
      getReader: () => mockReader,
    }

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        body: mockBody,
      })
    ) as any

    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test' } })
    const btn = screen.getByText('生成').closest('button')!
    fireEvent.click(btn)

    await waitFor(() => {
      expect(screen.getByText(/正在识别输入类型/)).toBeInTheDocument()
    })

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('笔记生成完成！')
    }, { timeout: 3000 })
  })

  it('handles SSE error phase', async () => {
    const { toast } = await import('sonner')
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"error","code":"E_BAD_REQUEST","message":"参数错误","recoverable":true}\n\n'),
        })
        .mockResolvedValueOnce({ done: true, value: undefined }),
      releaseLock: vi.fn(),
    }
    const mockBody = {
      getReader: () => mockReader,
    }

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        body: mockBody,
      })
    ) as any

    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test' } })
    const btn = screen.getByText('生成').closest('button')!
    fireEvent.click(btn)

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('参数错误')
    }, { timeout: 3000 })
  })

  it('shows editor card after generation completes', async () => {
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"detect","sourceType":"topic"}\n\n'),
        })
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"generate","chunk":"hello"}\n\n'),
        })
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"final","note":{"title":"My Title","body":"My Body","tags":["tag1"]},"noteId":"n1"}\n\n'),
        })
        .mockResolvedValueOnce({ done: true, value: undefined }),
      releaseLock: vi.fn(),
    }
    const mockBody = {
      getReader: () => mockReader,
    }

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        body: mockBody,
      })
    ) as any

    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test' } })
    const btn = screen.getByText('生成').closest('button')!
    fireEvent.click(btn)

    await waitFor(() => {
      expect(screen.getByText('编辑笔记')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('triggers generate on Enter key', () => {
    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test topic' } })

    const mockFetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        body: {
          getReader: () => ({
            read: vi.fn().mockResolvedValue({ done: true }),
            releaseLock: vi.fn(),
          }),
        },
      })
    ) as any
    global.fetch = mockFetch

    fireEvent.keyDown(input, { key: 'Enter' })
    expect(mockFetch).toHaveBeenCalled()
  })

  it('shows preview skeleton before generation', () => {
    render(<HomePage />)
    expect(screen.getByText('预览')).toBeInTheDocument()
  })

  it('displays generated tags in editor', async () => {
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({
          done: false,
          value: new TextEncoder().encode('event: progress\ndata: {"phase":"final","note":{"title":"T","body":"B","tags":["美妆","护肤"]},"noteId":"n1"}\n\n'),
        })
        .mockResolvedValueOnce({ done: true, value: undefined }),
      releaseLock: vi.fn(),
    }
    const mockBody = {
      getReader: () => mockReader,
    }

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        body: mockBody,
      })
    ) as any

    render(<HomePage />)
    const input = screen.getByPlaceholderText(/输入主题文字/) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'test' } })
    const btn = screen.getByText('生成').closest('button')!
    fireEvent.click(btn)

    await waitFor(() => {
      const badges = screen.getAllByText('#美妆')
      expect(badges.length).toBeGreaterThanOrEqual(1)
      const tags2 = screen.getAllByText('#护肤')
      expect(tags2.length).toBeGreaterThanOrEqual(1)
    }, { timeout: 3000 })
  })
})
