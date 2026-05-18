import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TopBar } from '@/components/top-bar'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}))

import { usePathname } from 'next/navigation'

const mockedUsePathname = vi.mocked(usePathname)

describe('TopBar', () => {
  beforeEach(() => {
    mockedUsePathname.mockReturnValue('/')
  })

  it('renders app title and logo', () => {
    render(<TopBar />)
    expect(screen.getByText('小红书笔记生成助手')).toBeInTheDocument()
  })

  it('renders status badge', () => {
    render(<TopBar />)
    expect(screen.getByText('运行中')).toBeInTheDocument()
  })

  it('renders navigation links', () => {
    render(<TopBar />)
    expect(screen.getByText('历史')).toBeInTheDocument()
    expect(screen.getByText('设置')).toBeInTheDocument()
  })

  it('highlights history link when on /history', () => {
    mockedUsePathname.mockReturnValue('/history')
    render(<TopBar />)
    const historyLink = screen.getByText('历史').closest('a')
    expect(historyLink).toHaveClass('bg-primary')
  })

  it('highlights settings link when on /settings', () => {
    mockedUsePathname.mockReturnValue('/settings')
    render(<TopBar />)
    const settingsLink = screen.getByText('设置').closest('a')
    expect(settingsLink).toHaveClass('bg-primary')
  })

  it('does not highlight history link when on home', () => {
    mockedUsePathname.mockReturnValue('/')
    render(<TopBar />)
    const historyLink = screen.getByText('历史').closest('a')
    expect(historyLink).not.toHaveClass('bg-primary')
  })

  it('logo links to home', () => {
    render(<TopBar />)
    const logo = screen.getByText('小红书笔记生成助手').closest('a')
    expect(logo).toHaveAttribute('href', '/')
  })
})
