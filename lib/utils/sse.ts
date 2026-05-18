import { SseEvent } from '../types'

export function createSseStream() {
  const encoder = new TextEncoder()
  let closed = false
  const queue: SseEvent[] = []
  let pullController: ReadableStreamDefaultController<Uint8Array> | null = null

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      pullController = controller
      // flush queued events
      while (queue.length > 0) {
        const ev = queue.shift()!
        sendEvent(ev)
      }
    },
    cancel() {
      closed = true
      pullController = null
    },
  })

  function sendEvent(data: SseEvent) {
    if (closed) return
    const payload = `event: progress\ndata: ${JSON.stringify(data)}\n\n`
    if (pullController) {
      pullController.enqueue(encoder.encode(payload))
    } else {
      queue.push(data)
    }
  }

  function close() {
    if (closed) return
    closed = true
    pullController?.close()
    pullController = null
  }

  return { stream, send: sendEvent, close }
}
