import { z } from 'zod'
import { MaterialPack } from '../types'
import { Parser } from './types'
import { callOpenCli } from '../opencli'

const xhsOutputSchema = z.object({
  title: z.string().optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
})

export const xiaohongshuParser: Parser = {
  type: 'xiaohongshu',
  async extract(ctx): Promise<MaterialPack> {
    const raw = await callOpenCli(['xiaohongshu', 'note', ctx.input, '-f', 'json'])
    const parsed = JSON.parse(raw)
    const validated = xhsOutputSchema.parse(parsed)

    return {
      sourceType: 'xiaohongshu',
      rawInput: ctx.input,
      title: validated.title ?? '',
      body: validated.body ?? '',
      tags: validated.tags ?? [],
      imageLocalPaths: [], // populated by image download step
      meta: { imageUrls: validated.images ?? [] },
    }
  },
}
