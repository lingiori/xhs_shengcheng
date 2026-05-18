import { describe, it, expect, vi } from 'vitest'
import { pickParser } from '@/lib/parsers'
import { topicParser } from '@/lib/parsers/topic'

vi.mock('@/lib/opencli', () => ({
  callOpenCli: vi.fn(),
}))

import { callOpenCli } from '@/lib/opencli'
const mockedCall = vi.mocked(callOpenCli)

describe('pickParser', () => {
  it('returns correct parser by type', () => {
    expect(pickParser('topic').type).toBe('topic')
    expect(pickParser('xiaohongshu').type).toBe('xiaohongshu')
    expect(pickParser('ali1688').type).toBe('ali1688')
    expect(pickParser('douyin').type).toBe('douyin')
    expect(pickParser('taobao').type).toBe('taobao')
  })
})

describe('topicParser', () => {
  it('returns MaterialPack with input as title', async () => {
    const result = await topicParser.extract({ input: '今天穿什么', sourceType: 'topic' })
    expect(result.sourceType).toBe('topic')
    expect(result.title).toBe('今天穿什么')
    expect(result.imageLocalPaths).toEqual([])
  })
})

describe('xiaohongshuParser', () => {
  it('parses opencli output', async () => {
    mockedCall.mockResolvedValue(JSON.stringify({ title: 'Hello', body: 'World', tags: ['a'], images: ['img1'] }))
    const parser = pickParser('xiaohongshu')
    const result = await parser.extract({ input: 'https://xhslink.com/abc', sourceType: 'xiaohongshu' })
    expect(result.title).toBe('Hello')
    expect(result.body).toBe('World')
    expect(result.tags).toEqual(['a'])
    expect(result.meta).toEqual({ imageUrls: ['img1'] })
  })
})

describe('ali1688Parser', () => {
  it('parses item and assets', async () => {
    mockedCall.mockImplementation(async (args) => {
      if (args[0] === '1688' && args[1] === 'item') {
        return JSON.stringify({ title: 'Product', price: '99', description: 'Nice', sellingPoints: ['A'], skus: ['S'] })
      }
      return JSON.stringify({ images: ['img1', 'img2'] })
    })
    const parser = pickParser('ali1688')
    const result = await parser.extract({ input: 'https://detail.1688.com/offer/123', sourceType: 'ali1688' })
    expect(result.title).toBe('Product')
    expect(result.productInfo?.price).toBe('99')
    expect(result.productInfo?.sellingPoints).toEqual(['A'])
  })
})

describe('stubs', () => {
  it('douyin throws', async () => {
    await expect(pickParser('douyin').extract({ input: '', sourceType: 'douyin' })).rejects.toMatchObject({ code: 'E_UNKNOWN_PARSE' })
  })
  it('taobao throws', async () => {
    await expect(pickParser('taobao').extract({ input: '', sourceType: 'taobao' })).rejects.toMatchObject({ code: 'E_UNKNOWN_PARSE' })
  })
})
