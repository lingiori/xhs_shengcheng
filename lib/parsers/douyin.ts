import { AppError } from '../errors'
import { MaterialPack } from '../types'
import { Parser } from './types'

export const douyinStub: Parser = {
  type: 'douyin',
  async extract(): Promise<MaterialPack> {
    throw new AppError('E_UNKNOWN_PARSE', '抖音适配器尚未实现（V2）', false)
  },
}
