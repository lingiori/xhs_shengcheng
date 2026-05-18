import { describe, it, expect } from 'vitest'
import { detectSourceType } from '@/lib/utils/url'

describe('detectSourceType', () => {
  it('detects xiaohongshu URLs', () => {
    expect(detectSourceType('https://www.xiaohongshu.com/explore/abc123')).toBe('xiaohongshu')
    expect(detectSourceType('https://xhslink.com/abc')).toBe('xiaohongshu')
    expect(detectSourceType('https://www.xiaohongshu.com/discovery/item/abc')).toBe('xiaohongshu')
  })

  it('detects 1688 URLs', () => {
    expect(detectSourceType('https://detail.1688.com/offer/12345678')).toBe('ali1688')
    expect(detectSourceType('https://m.1688.com/offer/12345678')).toBe('ali1688')
  })

  it('detects taobao URLs', () => {
    expect(detectSourceType('https://item.taobao.com/item.htm?id=123')).toBe('taobao')
    expect(detectSourceType('https://detail.tmall.com/item.htm?id=123')).toBe('taobao')
    expect(detectSourceType('https://m.tb.cn/h.abc')).toBe('taobao')
  })

  it('detects douyin URLs', () => {
    expect(detectSourceType('https://www.douyin.com/video/abc123')).toBe('douyin')
    expect(detectSourceType('https://v.douyin.com/abc123')).toBe('douyin')
  })

  it('falls back to topic for plain text', () => {
    expect(detectSourceType('今天穿什么')).toBe('topic')
    expect(detectSourceType('  ')).toBe('topic')
    expect(detectSourceType('')).toBe('topic')
  })
})
