import { MaterialPack, GeneratedNote } from '../types'
import { createClient, getLlmConfig } from './client'
import { composeMessages } from './prompts/compose'
import { AppError } from '../errors'

export async function* generateStream(pack: MaterialPack): AsyncGenerator<string, GeneratedNote, unknown> {
  const client = createClient()
  const config = getLlmConfig()
  const messages = composeMessages(pack)

  const stream = await client.chat.completions.create({
    model: config.model,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
    stream: true,
    response_format: { type: 'json_object' },
  })

  let buffer = ''
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? ''
    if (delta) {
      buffer += delta
      yield delta
    }
  }

  const parsed = parseGenerated(buffer)
  return parsed
}

export function parseGenerated(raw: string): GeneratedNote {
  try {
    const json = JSON.parse(raw.trim())
    return {
      title: String(json.title ?? ''),
      body: String(json.body ?? ''),
      tags: Array.isArray(json.tags) ? json.tags.map(String) : [],
      coverSuggestion: json.coverSuggestion
        ? { imageIndex: Number(json.coverSuggestion.imageIndex ?? 0), reason: String(json.coverSuggestion.reason ?? '') }
        : undefined,
    }
  } catch {
    throw new AppError('E_LLM_PARSE', '生成结果解析失败', true)
  }
}
