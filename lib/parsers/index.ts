import { SourceType } from '../types'
import { Parser } from './types'
import { topicParser } from './topic'
import { xiaohongshuParser } from './xiaohongshu'
import { ali1688Parser } from './ali1688'
import { douyinStub } from './douyin'
import { taobaoStub } from './taobao'

const registry: Record<SourceType, Parser> = {
  topic: topicParser,
  xiaohongshu: xiaohongshuParser,
  ali1688: ali1688Parser,
  douyin: douyinStub,
  taobao: taobaoStub,
}

export function pickParser(type: SourceType): Parser {
  return registry[type]
}
