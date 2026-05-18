import { MaterialPack } from '../types'
import { Parser } from './types'

export const topicParser: Parser = {
  type: 'topic',
  async extract(ctx): Promise<MaterialPack> {
    return {
      sourceType: 'topic',
      rawInput: ctx.input,
      title: ctx.input.trim(),
      body: '',
      tags: [],
      imageLocalPaths: [],
    }
  },
}
