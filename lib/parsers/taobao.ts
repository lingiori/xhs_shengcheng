import { AppError } from '../errors'
import { MaterialPack } from '../types'
import { Parser } from './types'

export const taobaoStub: Parser = {
  type: 'taobao',
  async extract(): Promise<MaterialPack> {
    throw new AppError('E_UNKNOWN_PARSE', '淘宝适配器尚未实现（V2）', false)
  },
}
