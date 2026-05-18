import { NextRequest } from 'next/server'
import fs from 'fs'
import path from 'path'
import { env } from '@/lib/env'

/**
 * GET /api/images/[...path]
 * 图片静态文件代理：从本地 DATA_DIR/images/ 目录读取图片，含路径遍历防护
 *
 * 路由参数（Next.js 16 Promise 风格，catch-all）：
 * - path: string[] - 图片相对路径片段
 *
 * 成功响应：图片二进制流（Content-Type 根据扩展名自动判断）
 * 失败响应：{ ok: false, error: { code: 'E_BAD_REQUEST', message, recoverable } } (400, 路径遍历攻击)
 *          { ok: false, error: { code: 'E_NOT_FOUND', message, recoverable } } (404, 图片不存在)
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params
  const dataDir = env.DATA_DIR
  const imagePath = path.join(dataDir, 'images', ...segments)

  // Prevent path traversal
  const resolved = path.resolve(imagePath)
  const allowedRoot = path.resolve(path.join(dataDir, 'images'))
  if (!resolved.startsWith(allowedRoot)) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '非法路径', recoverable: false } }, { status: 400 })
  }

  if (!fs.existsSync(resolved)) {
    return Response.json({ ok: false, error: { code: 'E_NOT_FOUND', message: '图片不存在', recoverable: false } }, { status: 404 })
  }

  const ext = path.extname(resolved).toLowerCase()
  const contentTypeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
  }
  const contentType = contentTypeMap[ext] || 'application/octet-stream'
  const buf = fs.readFileSync(resolved)

  return new Response(buf, { headers: { 'Content-Type': contentType } })
}
