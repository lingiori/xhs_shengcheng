import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import NoteDetailPage from '@/app/note/[id]/page'

// Mock next/navigation
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useParams: vi.fn(() => ({ id: 'n1' })),
  useRouter: vi.fn(() => ({ push: mockPush })),
  usePathname: vi.fn(() => '/note/n1'),
}))

// Mock next/link
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

// Mock top-bar
vi.mock('@/components/top-bar', () => ({
  TopBar: () => <div data-testid="top-bar">TopBar</div>,
}))

describe('NoteDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    mockPush.mockClear()
  })

  it('renders loading state initially', () => {
    global.fetch = vi.fn(() => new Promise(() => {})) as any
    render(<NoteDetailPage />)
    expect(screen.getByText('返回')).toBeInTheDocument()
    expect(screen.getByTestId('top-bar')).toBeInTheDocument()
  })

  it('renders note detail after loading', async () => {
    global.fetch = vi.fn((url: string) => {
      if (url === '/api/notes/n1') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ok: true,
            data: {
              id: 'n1',
              sourceType: 'topic',
              title: 'My Note',
              body: 'Note body content',
              tags: '["tag1","tag2"]',
              images: '[]',
              status: 'draft',
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          }),
        })
      }
      return Promise.resolve({ ok: true })
    }) as any

    render(<NoteDetailPage />)
    await waitFor(() => {
      expect(screen.getByDisplayValue('My Note')).toBeInTheDocument()
    })
    expect(screen.getByDisplayValue('Note body content')).toBeInTheDocument()
  })

  it('saves note on save button click', async () => {
    const { toast } = await import('sonner')
    global.fetch = vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/notes/n1' && !init) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ok: true,
            data: {
              id: 'n1',
              sourceType: 'topic',
              title: 'My Note',
              body: 'Body',
              tags: '[]',
              images: '[]',
              status: 'draft',
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          }),
        })
      }
      if (url === '/api/notes/n1' && init?.method === 'PATCH') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) })
      }
      return Promise.resolve({ ok: true })
    }) as any

    render(<NoteDetailPage />)
    await waitFor(() => {
      expect(screen.getByText('保存')).toBeInTheDocument()
    })

    const saveBtn = screen.getByText('保存')
    fireEvent.click(saveBtn)

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('已保存')
    })
  })

  it('deletes note and redirects', async () => {
    const { toast } = await import('sonner')
    global.fetch = vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/notes/n1' && !init) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ok: true,
            data: {
              id: 'n1',
              sourceType: 'topic',
              title: 'My Note',
              body: 'Body',
              tags: '[]',
              images: '[]',
              status: 'draft',
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          }),
        })
      }
      if (url === '/api/notes/n1' && init?.method === 'DELETE') {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true }) })
      }
      return Promise.resolve({ ok: true })
    }) as any

    render(<NoteDetailPage />)
    await waitFor(() => {
      expect(screen.getByText('删除')).toBeInTheDocument()
    })

    const deleteBtn = screen.getByText('删除')
    fireEvent.click(deleteBtn)

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('已删除')
      expect(mockPush).toHaveBeenCalledWith('/history')
    })
  })

  it('copies note to clipboard', async () => {
    const { toast } = await import('sonner')
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(global.navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      writable: true,
      configurable: true,
    })

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          ok: true,
          data: {
            id: 'n1',
            sourceType: 'topic',
            title: 'My Note',
            body: 'Body',
            tags: '["tag1"]',
            images: '[]',
            status: 'draft',
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        }),
      })
    ) as any

    render(<NoteDetailPage />)
    await waitFor(() => {
      expect(screen.getByText('复制')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('复制'))

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('已复制到剪贴板')
    })
  })
})
