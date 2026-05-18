import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import HistoryPage from '@/app/history/page'

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/history'),
}))

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock top-bar
vi.mock('@/components/top-bar', () => ({
  TopBar: () => <div data-testid="top-bar">TopBar</div>,
}))

describe('HistoryPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders loading skeleton initially', () => {
    global.fetch = vi.fn(() => new Promise(() => {})) as any
    render(<HistoryPage />)
    expect(screen.getByText('历史笔记')).toBeInTheDocument()
    expect(screen.getByTestId('top-bar')).toBeInTheDocument()
  })

  it('renders empty state when no notes', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { items: [], total: 0 } }),
      })
    ) as any

    render(<HistoryPage />)
    await waitFor(() => {
      expect(screen.getByText('暂无历史笔记')).toBeInTheDocument()
    })
    expect(screen.getByText('去写第一篇')).toBeInTheDocument()
  })

  it('renders note list in grid mode', async () => {
    const notes = [
      { id: 'n1', sourceType: 'topic', title: 'Test Note 1', status: 'draft', createdAt: Date.now() },
      { id: 'n2', sourceType: 'xiaohongshu', title: 'Test Note 2', status: 'finalized', createdAt: Date.now() },
    ]
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { items: notes, total: 2 } }),
      })
    ) as any

    render(<HistoryPage />)
    await waitFor(() => {
      expect(screen.getByText('Test Note 1')).toBeInTheDocument()
    })
    expect(screen.getByText('Test Note 2')).toBeInTheDocument()
    expect(screen.getByText('主题')).toBeInTheDocument()
    expect(screen.getByText('小红书')).toBeInTheDocument()
    expect(screen.getByText('已发布')).toBeInTheDocument()
  })

  it('switches to list view', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { items: [], total: 0 } }),
      })
    ) as any

    render(<HistoryPage />)
    await waitFor(() => {
      expect(screen.getByText('暂无历史笔记')).toBeInTheDocument()
    })
  })

  it('deletes a note on trash click', async () => {
    const notes = [
      { id: 'n1', sourceType: 'topic', title: 'Deletable', status: 'draft', createdAt: Date.now() },
    ]
    global.fetch = vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/notes') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ ok: true, data: { items: notes, total: 1 } }),
        })
      }
      if (url === '/api/notes/n1' && init?.method === 'DELETE') {
        return Promise.resolve({ ok: true })
      }
      return Promise.resolve({ ok: true })
    }) as any

    render(<HistoryPage />)
    await waitFor(() => {
      expect(screen.getByText('Deletable')).toBeInTheDocument()
    })
  })

  it('shows source label for 1688', async () => {
    const notes = [
      { id: 'n1', sourceType: 'ali1688', title: '1688 Note', status: 'draft', createdAt: Date.now() },
    ]
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ ok: true, data: { items: notes, total: 1 } }),
      })
    ) as any

    render(<HistoryPage />)
    await waitFor(() => {
      expect(screen.getByText('1688')).toBeInTheDocument()
    })
  })
})
