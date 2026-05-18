import { describe, it, expect, vi } from 'vitest'
import { parseGenerated } from '@/lib/llm/generate'
import { composeMessages } from '@/lib/llm/prompts/compose'

vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      _options: { model: 'deepseek-chat' },
      chat: {
        completions: {
          create: vi.fn().mockImplementation(async function* () {
            yield { choices: [{ delta: { content: '{"title":"Hello","body":"World","tags":["a"]}' } }] }
          }),
        },
      },
    })),
  }
})

vi.mock('@/lib/storage/settings', () => ({
  getSetting: vi.fn().mockReturnValue(undefined),
}))

import { generateStream } from '@/lib/llm/generate'

describe('parseGenerated', () => {
  it('parses valid JSON', () => {
    const result = parseGenerated('{"title":"T","body":"B","tags":["x"]}')
    expect(result.title).toBe('T')
    expect(result.tags).toEqual(['x'])
  })

  it('throws on invalid JSON', () => {
    expect(() => parseGenerated('not json')).toThrow()
  })
})

describe('composeMessages', () => {
  it('composes topic message', () => {
    const msgs = composeMessages({ sourceType: 'topic', rawInput: '今天穿什么', imageLocalPaths: [] })
    expect(msgs.some(m => m.role === 'user' && m.content.includes('今天穿什么'))).toBe(true)
  })

  it('composes xiaohongshu message', () => {
    const msgs = composeMessages({ sourceType: 'xiaohongshu', rawInput: 'url', title: 'T', body: 'B', tags: ['a'], imageLocalPaths: [] })
    expect(msgs.some(m => m.role === 'user' && m.content.includes('T'))).toBe(true)
  })
})

describe('generateStream', () => {
  it('yields chunks and returns parsed note', async () => {
    const gen = generateStream({ sourceType: 'topic', rawInput: 'test', imageLocalPaths: [] })
    const chunks: string[] = []
    let result = await gen.next()
    while (!result.done) {
      chunks.push(result.value)
      result = await gen.next()
    }
    expect(chunks.length).toBeGreaterThan(0)
    expect(result.value.title).toBe('Hello')
  })
})
