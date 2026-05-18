import { z } from 'zod'
import { MaterialPack } from '../types'
import { Parser } from './types'
import { callOpenCli } from '../opencli'

const itemSchema = z.object({
  title: z.string().optional(),
  price: z.string().optional(),
  description: z.string().optional(),
  sellingPoints: z.array(z.string()).optional(),
  skus: z.array(z.string()).optional(),
})

const assetsSchema = z.object({
  images: z.array(z.string()).optional(),
})

export const ali1688Parser: Parser = {
  type: 'ali1688',
  async extract(ctx): Promise<MaterialPack> {
    const [itemRaw, assetsRaw] = await Promise.all([
      callOpenCli(['1688', 'item', ctx.input, '-f', 'json']),
      callOpenCli(['1688', 'assets', ctx.input, '-f', 'json']).catch(() => '{}'),
    ])

    const item = itemSchema.parse(JSON.parse(itemRaw))
    const assets = assetsSchema.parse(JSON.parse(assetsRaw))

    return {
      sourceType: 'ali1688',
      rawInput: ctx.input,
      title: item.title ?? '',
      body: item.description ?? '',
      tags: [],
      imageLocalPaths: [],
      productInfo: {
        name: item.title ?? '',
        price: item.price,
        sellingPoints: item.sellingPoints,
        skus: item.skus,
      },
      meta: { imageUrls: assets.images ?? [] },
    }
  },
}
