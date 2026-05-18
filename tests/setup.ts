import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Suppress node:sqlite experimental warning
const originalEmitWarning = process.emitWarning.bind(process)
process.emitWarning = (warning: string | Error, ...args: unknown[]) => {
  const msg = typeof warning === 'string' ? warning : warning.message
  if (msg.includes('SQLite is an experimental')) return
  originalEmitWarning(warning, ...(args as [string?, string?]))
}

// Reset process.env per test
beforeEach(() => {
  vi.unstubAllEnvs()
})
