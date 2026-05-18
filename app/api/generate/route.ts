import { NextRequest } from 'next/server'
import { z } from 'zod'
import { detectSourceType } from '@/lib/utils/url'
import { pickParser } from '@/lib/parsers'
import { generateStream } from '@/lib/llm/generate'
import { createSseStream } from '@/lib/utils/sse'
import { createNote, updateNote } from '@/lib/storage/notes'
import { downloadImages } from '@/lib/images/download'
import { pickBestCover } from '@/lib/images/pick-cover'
import { toUserMessage } from '@/lib/errors'
import { randomUUID } from 'crypto'
import type { MaterialPack } from '@/lib/types'

const requestSchema = z.object({
  input: z.string().min(1),
  options: z.object({
    regenerate: z.enum(['all', 'title', 'body', 'tags', 'none']).optional(),
    noteId: z.string().optional(),
    imageCount: z.number().min(1).max(6).optional(),
    skipAiImage: z.boolean().optional(),
  }).optional(),
})

/**
 * POST /api/generate
 * SSE 主生成流程：识别来源 → 抽取内容 → 下载图片 → LLM 流式生成 → 选封面 → 保存笔记
 *
 * 请求体：
 * - input: string (必填) - 用户输入的主题文字或平台链接
 * - options.regenerate: 'all' | 'title' | 'body' | 'tags' | 'none' - 重生成范围
 * - options.noteId: string - 已有笔记ID，传入时为重新生成
 * - options.imageCount: number (1-6) - 期望图片数量
 * - options.skipAiImage: boolean - 是否跳过AI图片生成
 *
 * 响应：text/event-stream (SSE)
 * 事件阶段：
 * - detect: { phase, sourceType } 识别来源类型
 * - extract: { phase, status, downloaded?, total?, pack? } 抽取内容与下载图片
 * - generate: { phase, chunk } LLM 流式生成文本片段
 * - final: { phase, note, noteId } 生成完成，返回笔记和ID
 * - error: { phase, code, message, recoverable } 错误信息
 */
export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const { input, options } = parsed.data
  const { stream, send, close } = createSseStream()

  const controller = new AbortController()
  req.signal.addEventListener('abort', () => {
    controller.abort()
    close()
  })

  async function run() {
    try {
      // Phase: detect
      const sourceType = detectSourceType(input)
      send({ phase: 'detect', sourceType })
      if (controller.signal.aborted) return

      // Phase: extract
      let materialPack
      if (sourceType !== 'topic') {
        send({ phase: 'extract', status: 'start' })
        const parser = pickParser(sourceType)
        materialPack = await parser.extract({ input, sourceType })

        // Download images
        const imageUrls = (materialPack.meta?.imageUrls as string[]) ?? []
        if (imageUrls.length > 0) {
          send({ phase: 'extract', status: 'progress', downloaded: 0, total: imageUrls.length })
          const localPaths = await downloadImages(imageUrls, options?.noteId ?? randomUUID())
          materialPack.imageLocalPaths = localPaths
          send({ phase: 'extract', status: 'progress', downloaded: localPaths.length, total: imageUrls.length })
        }
        send({ phase: 'extract', status: 'done', pack: materialPack })
      } else {
        materialPack = { sourceType: 'topic', rawInput: input, imageLocalPaths: [] } as MaterialPack
      }
      if (controller.signal.aborted) return

      // Phase: generate
      const gen = generateStream(materialPack)
      let result = await gen.next()
      while (!result.done) {
        if (controller.signal.aborted) return
        send({ phase: 'generate', chunk: result.value })
        result = await gen.next()
      }
      const generatedNote = result.value
      if (controller.signal.aborted) return

      // Pick cover
      if (materialPack.imageLocalPaths.length > 0) {
        const best = await pickBestCover(materialPack.imageLocalPaths)
        if (best) {
          generatedNote.coverSuggestion = {
            imageIndex: materialPack.imageLocalPaths.indexOf(best.path),
            reason: '尺寸与构图最优',
          }
        }
      }

      // Save to DB
      const noteId = options?.noteId ?? randomUUID()
      const existing = options?.noteId
      if (existing) {
        updateNote(noteId, {
          title: generatedNote.title,
          body: generatedNote.body,
          tags: JSON.stringify(generatedNote.tags),
          coverImage: generatedNote.coverSuggestion ? materialPack.imageLocalPaths[generatedNote.coverSuggestion.imageIndex] : null,
          images: JSON.stringify(materialPack.imageLocalPaths),
          materialPack: JSON.stringify(materialPack),
          status: 'draft',
        })
      } else {
        createNote({
          id: noteId,
          sourceType,
          sourceInput: input,
          title: generatedNote.title,
          body: generatedNote.body,
          tags: JSON.stringify(generatedNote.tags),
          coverImage: generatedNote.coverSuggestion ? materialPack.imageLocalPaths[generatedNote.coverSuggestion.imageIndex] : null,
          images: JSON.stringify(materialPack.imageLocalPaths),
          materialPack: JSON.stringify(materialPack),
          status: 'draft',
        })
      }

      send({ phase: 'final', note: generatedNote, noteId })
      close()
    } catch (err: unknown) {
      const { code, message, recoverable } = toUserMessage(err)
      send({ phase: 'error', code, message, recoverable })
      close()
    }
  }

  run()

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  })
}
