import { NextRequest } from 'next/server'
import { z } from 'zod'
import { createSseStream } from '@/lib/utils/sse'
import { rewriteParagraph } from '@/lib/llm/rewrite'
import { getNoteById } from '@/lib/storage/notes'
import { toUserMessage } from '@/lib/errors'

const requestSchema = z.object({
  noteId: z.string(),
  selectedText: z.string().min(1),
  surroundingContext: z.string().optional(),
  prompt: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ ok: false, error: { code: 'E_BAD_REQUEST', message: '请求参数有误', recoverable: true } }, { status: 400 })
  }

  const { noteId, selectedText, surroundingContext, prompt } = parsed.data
  const { stream, send, close } = createSseStream()

  async function run() {
    try {
      const note = getNoteById(noteId)
      if (!note) {
        send({ phase: 'error', code: 'E_NOT_FOUND', message: '笔记不存在', recoverable: false })
        close()
        return
      }

      const gen = rewriteParagraph({ selectedText, surroundingContext: surroundingContext ?? note.body, prompt })
      let result = await gen.next()
      let full = ''
      while (!result.done) {
        send({ phase: 'generate', chunk: result.value })
        full += result.value
        result = await gen.next()
      }

      send({ phase: 'final', note: { title: note.title, body: full, tags: JSON.parse(note.tags || '[]') }, noteId })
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
