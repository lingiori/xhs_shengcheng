import sharp from 'sharp'
import path from 'path'

export interface ImageScore {
  path: string
  score: number
}

export async function scoreImage(imagePath: string, index: number): Promise<ImageScore> {
  let score = 0
  try {
    const meta = await sharp(imagePath).metadata()
    const width = meta.width ?? 0
    const height = meta.height ?? 0
    const ratio = height > 0 ? width / height : 1

    if (width >= 1080) score += 1
    if (ratio >= 0.7 && ratio <= 1.3) score += 1
    score += Math.max(0, 1 - index * 0.5) // earlier images get bonus
  } catch {
    // broken image gets 0
  }
  return { path: imagePath, score }
}

export async function pickBestCover(imagePaths: string[]): Promise<ImageScore | undefined> {
  if (imagePaths.length === 0) return undefined
  const scored = await Promise.all(imagePaths.map((p, i) => scoreImage(p, i)))
  scored.sort((a, b) => b.score - a.score)
  return scored[0]
}
