import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { env } from '../env'

export async function downloadImage(url: string, destDir: string, filename: string): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${url}`)
  }
  const buf = Buffer.from(await response.arrayBuffer())
  const ext = path.extname(filename) || '.jpg'
  const base = path.basename(filename, ext)
  const outPath = path.join(destDir, `${base}.jpg`)

  await sharp(buf)
    .jpeg({ quality: 85, progressive: true })
    .toFile(outPath)

  return outPath
}

export async function downloadImages(urls: string[], noteId: string): Promise<string[]> {
  const dataDir = env.DATA_DIR
  const destDir = path.resolve(dataDir, 'images', noteId)
  fs.mkdirSync(destDir, { recursive: true })

  const results: string[] = []
  for (let i = 0; i < urls.length; i++) {
    try {
      const localPath = await downloadImage(urls[i], destDir, `${String(i + 1).padStart(2, '0')}.jpg`)
      results.push(localPath)
    } catch {
      // skip failed downloads
    }
  }
  return results
}
