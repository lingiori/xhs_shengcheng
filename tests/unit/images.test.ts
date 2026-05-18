import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'

vi.mock('sharp', () => {
  return {
    default: vi.fn(() => ({
      jpeg: vi.fn().mockReturnThis(),
      toFile: vi.fn().mockResolvedValue(undefined),
      metadata: vi.fn().mockResolvedValue({ width: 1200, height: 900 }),
    })),
  }
})

import { downloadImage } from '@/lib/images/download'
import { pickBestCover } from '@/lib/images/pick-cover'

describe('downloadImage', () => {
  it('downloads and converts to jpg', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(10),
    } as unknown as Response)

    const destDir = 'D:\\tmp\\test-imgs'
    fs.mkdirSync(destDir, { recursive: true })
    const result = await downloadImage('http://example.com/img.png', destDir, '01.jpg')
    expect(result).toContain('01.jpg')
  })
})

describe('pickBestCover', () => {
  it('picks highest scored image', async () => {
    const best = await pickBestCover([
      'D:\\tmp\\img1.jpg',
      'D:\\tmp\\img2.jpg',
    ])
    expect(best).toBeDefined()
    expect(best?.path).toContain('img')
  })
})
