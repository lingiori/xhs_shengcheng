import { createClient, getLlmConfig } from './client'

export async function* rewriteParagraph({
  selectedText,
  surroundingContext,
  prompt,
}: {
  selectedText: string
  surroundingContext?: string
  prompt?: string
}): AsyncGenerator<string, string, unknown> {
  const client = createClient()
  const config = getLlmConfig()
  const system = `你是一位小红书文案编辑。用户选中了一段文字，请根据上下文和提示重写这段文字，保持小红书风格。只输出重写后的段落，不要输出 JSON。`

  const user = `上下文：\n${surroundingContext ?? ''}\n\n选中文本：\n${selectedText}\n\n重写要求：\n${prompt ?? '保持风格，优化表达'}`

  const stream = await client.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    stream: true,
  })

  let full = ''
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? ''
    if (delta) {
      full += delta
      yield delta
    }
  }

  return full
}
